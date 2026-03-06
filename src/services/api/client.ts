import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import { getSecureItem, setSecureItem, removeSecureItem } from '../storage/secureStorage';
import { API_BASE_URL, API_TIMEOUT } from '../../constants/config';
import { ApiResponse } from '../../types';

/**
 * API Client class with interceptors for authentication and error handling
 * Implements automatic token refresh and retry logic with exponential backoff
 */
class ApiClient {
  private client: AxiosInstance;
  private refreshPromise: Promise<string> | null = null;
  private readonly MAX_RETRIES = 3;
  private readonly INITIAL_RETRY_DELAY = 1000; // 1 second

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  /**
   * Sets up request and response interceptors
   */
  private setupInterceptors(): void {
    // Request interceptor: Add authentication token
    this.client.interceptors.request.use(
      async (config) => {
        const token = await getSecureItem('accessToken');
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor: Handle token refresh and errors
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & {
          _retry?: boolean;
          _retryCount?: number;
        };

        // Handle 401 Unauthorized - Token refresh
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const newToken = await this.refreshAccessToken();
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
            }
            return this.client(originalRequest);
          } catch (refreshError) {
            // Refresh failed, logout user
            await this.handleAuthFailure();
            return Promise.reject(refreshError);
          }
        }

        // Handle network errors with retry logic
        if (this.shouldRetry(error)) {
          const retryCount = originalRequest._retryCount || 0;

          if (retryCount < this.MAX_RETRIES) {
            originalRequest._retryCount = retryCount + 1;

            // Exponential backoff
            const delay = this.INITIAL_RETRY_DELAY * Math.pow(2, retryCount);
            await this.sleep(delay);

            return this.client(originalRequest);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  /**
   * Refreshes the access token using the refresh token
   * Prevents multiple simultaneous refresh requests
   */
  private async refreshAccessToken(): Promise<string> {
    // Prevent multiple simultaneous refresh requests
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = (async () => {
      try {
        const refreshToken = await getSecureItem('refreshToken');
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        const response = await axios.post(`${API_BASE_URL}/api/auth/refresh`, {
          refreshToken,
        });

        const { accessToken, refreshToken: newRefreshToken } = response.data;
        await setSecureItem('accessToken', accessToken);
        await setSecureItem('refreshToken', newRefreshToken);

        return accessToken;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  /**
   * Handles authentication failure by clearing tokens
   */
  private async handleAuthFailure(): Promise<void> {
    await removeSecureItem('accessToken');
    await removeSecureItem('refreshToken');
    // Note: Auth store logout will be handled by the auth service
  }

  /**
   * Determines if a request should be retried
   */
  private shouldRetry(error: AxiosError): boolean {
    // Retry on network errors or 5xx server errors
    if (!error.response) {
      return true; // Network error
    }

    const status = error.response.status;
    return status >= 500 && status < 600;
  }

  /**
   * Sleep utility for retry delays
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Handles API response and extracts data
   */
  private handleResponse<T>(response: ApiResponse<T>): T {
    if (!response.success || response.data === undefined) {
      throw new Error(response.error?.message || 'Request failed');
    }
    return response.data;
  }

  /**
   * HTTP GET request
   */
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<ApiResponse<T>>(url, config);
    return this.handleResponse(response.data);
  }

  /**
   * HTTP POST request
   */
  async post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.post<ApiResponse<T>>(url, data, config);
    return this.handleResponse(response.data);
  }

  /**
   * HTTP PUT request
   */
  async put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.put<ApiResponse<T>>(url, data, config);
    return this.handleResponse(response.data);
  }

  /**
   * HTTP PATCH request
   */
  async patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.patch<ApiResponse<T>>(url, data, config);
    return this.handleResponse(response.data);
  }

  /**
   * HTTP DELETE request
   */
  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<ApiResponse<T>>(url, config);
    return this.handleResponse(response.data);
  }

  /**
   * Gets the underlying Axios instance for advanced usage
   */
  getClient(): AxiosInstance {
    return this.client;
  }
}

/**
 * Singleton instance of ApiClient
 */
export const apiClient = new ApiClient();
