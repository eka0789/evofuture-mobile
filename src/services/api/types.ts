/**
 * API-specific types and interfaces
 */

/**
 * Configuration for API requests with retry logic
 */
export interface RetryConfig {
  maxRetries: number;
  initialDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
}

/**
 * Request metadata for tracking and debugging
 */
export interface RequestMetadata {
  requestId?: string;
  timestamp: number;
  retryCount: number;
}

/**
 * API client configuration
 */
export interface ApiClientConfig {
  baseURL: string;
  timeout: number;
  retryConfig?: Partial<RetryConfig>;
}

/**
 * Token refresh response
 */
export interface TokenRefreshResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}
