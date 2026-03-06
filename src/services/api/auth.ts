import { apiClient } from './client';
import { AuthSession, AuthTokens, User } from '../../types';

/**
 * Authentication API service
 * Handles user authentication operations including sign in, sign up, OAuth, and sign out
 */
export const authApi = {
  /**
   * Sign in with email and password
   * @param email - User email address
   * @param password - User password
   * @returns Authentication session with user and tokens
   */
  signIn: (email: string, password: string): Promise<AuthSession> =>
    apiClient.post<AuthSession>('/api/auth/signin', { email, password }),

  /**
   * Sign up a new user
   * @param email - User email address
   * @param password - User password
   * @param name - User full name
   * @returns Authentication session with user and tokens
   */
  signUp: (email: string, password: string, name: string): Promise<AuthSession> =>
    apiClient.post<AuthSession>('/api/auth/signup', { email, password, name }),

  /**
   * Sign out the current user
   * Invalidates the current session on the server
   */
  signOut: (): Promise<void> => apiClient.post<void>('/api/auth/signout'),

  /**
   * Authenticate with Google OAuth
   * @param idToken - Google ID token from OAuth flow
   * @returns Authentication session with user and tokens
   */
  googleAuth: (idToken: string): Promise<AuthSession> =>
    apiClient.post<AuthSession>('/api/auth/google', { idToken }),

  /**
   * Refresh access token using refresh token
   * @param refreshToken - Current refresh token
   * @returns New access and refresh tokens
   */
  refreshToken: (refreshToken: string): Promise<AuthTokens> =>
    apiClient.post<AuthTokens>('/api/auth/refresh', { refreshToken }),
};
