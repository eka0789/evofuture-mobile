import { create } from 'zustand';
import { User, AuthTokens } from '../types';
import { setSecureItem, getSecureItem, removeSecureItem } from '../services/storage/secureStorage';
import { authApi } from '../services/api/auth';
import { userApi } from '../services/api/user';
import { SESSION_TIMEOUT } from '../constants/config';

/**
 * Authentication state interface
 */
interface AuthState {
  // State
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  lastActivityAt: number | null;
  sessionTimeoutId: NodeJS.Timeout | null;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signInWithOAuth: (provider: 'google', accessToken: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  setUser: (user: User) => void;
  setTokens: (tokens: AuthTokens) => Promise<void>;
  updateLastActivity: () => void;
  checkSession: () => void;
  restoreSession: () => Promise<void>;
  startSessionTimeout: () => void;
}

/**
 * Authentication store using Zustand
 * Manages user authentication state, tokens, session timeout, and auto-logout
 */
export const useAuthStore = create<AuthState>((set, get) => ({
  // Initial state
  user: null,
  tokens: null,
  isAuthenticated: false,
  isLoading: false,
  lastActivityAt: null,
  sessionTimeoutId: null,

  /**
   * Login action - authenticates user with email and password
   * @deprecated Use signIn instead
   */
  login: async (email: string, password: string) => {
    return get().signIn(email, password);
  },

  /**
   * Sign in action - authenticates user with email and password
   */
  signIn: async (email: string, password: string) => {
    set({ isLoading: true });

    try {
      const response = await authApi.signIn(email, password);

      const { user, tokens } = response;

      // Store tokens securely
      await setSecureItem('accessToken', tokens.accessToken);
      await setSecureItem('refreshToken', tokens.refreshToken);
      await setSecureItem('tokenExpiresAt', tokens.expiresAt.toString());

      // Update state
      set({
        user,
        tokens,
        isAuthenticated: true,
        isLoading: false,
        lastActivityAt: Date.now(),
      });

      // Start session timeout tracking
      get().startSessionTimeout();
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  /**
   * Sign up action - creates a new user account
   */
  signUp: async (email: string, password: string, name: string) => {
    set({ isLoading: true });

    try {
      const response = await authApi.signUp(email, password, name);

      const { user, tokens } = response;

      // Store tokens securely
      await setSecureItem('accessToken', tokens.accessToken);
      await setSecureItem('refreshToken', tokens.refreshToken);
      await setSecureItem('tokenExpiresAt', tokens.expiresAt.toString());

      // Update state
      set({
        user,
        tokens,
        isAuthenticated: true,
        isLoading: false,
        lastActivityAt: Date.now(),
      });

      // Start session timeout tracking
      get().startSessionTimeout();
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  /**
   * Sign in with OAuth - authenticates user with OAuth provider
   */
  signInWithOAuth: async (provider: 'google', accessToken: string) => {
    set({ isLoading: true });

    try {
      const response = await authApi.oauthSignIn(provider, accessToken);

      const { user, tokens } = response;

      // Store tokens securely
      await setSecureItem('accessToken', tokens.accessToken);
      await setSecureItem('refreshToken', tokens.refreshToken);
      await setSecureItem('tokenExpiresAt', tokens.expiresAt.toString());

      // Update state
      set({
        user,
        tokens,
        isAuthenticated: true,
        isLoading: false,
        lastActivityAt: Date.now(),
      });

      // Start session timeout tracking
      get().startSessionTimeout();
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  /**
   * Logout action - clears all authentication data
   */
  logout: async () => {
    try {
      // Call logout API endpoint
      await authApi.signOut();
    } catch (error) {
      console.error('Logout API call failed:', error);
      // Continue with local logout even if API call fails
    }

    // Clear session timeout
    const { sessionTimeoutId } = get();
    if (sessionTimeoutId) {
      clearTimeout(sessionTimeoutId);
    }

    // Clear secure storage
    await removeSecureItem('accessToken');
    await removeSecureItem('refreshToken');
    await removeSecureItem('tokenExpiresAt');

    // Reset state
    set({
      user: null,
      tokens: null,
      isAuthenticated: false,
      lastActivityAt: null,
      sessionTimeoutId: null,
    });
  },

  /**
   * Refresh token action - refreshes the access token
   */
  refreshToken: async () => {
    const { tokens } = get();

    if (!tokens?.refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const newTokens = await authApi.refreshToken(tokens.refreshToken);

      // Store new tokens securely
      await setSecureItem('accessToken', newTokens.accessToken);
      await setSecureItem('refreshToken', newTokens.refreshToken);
      await setSecureItem('tokenExpiresAt', newTokens.expiresAt.toString());

      // Update state
      set({
        tokens: newTokens,
        lastActivityAt: Date.now(),
      });
    } catch (error) {
      console.error('Token refresh failed:', error);
      // If refresh fails, logout user
      await get().logout();
      throw error;
    }
  },

  /**
   * Set user action - updates the user in state
   */
  setUser: (user: User) => {
    set({ user });
  },

  /**
   * Set tokens action - updates tokens in state and secure storage
   */
  setTokens: async (tokens: AuthTokens) => {
    await setSecureItem('accessToken', tokens.accessToken);
    await setSecureItem('refreshToken', tokens.refreshToken);
    await setSecureItem('tokenExpiresAt', tokens.expiresAt.toString());

    set({ tokens });
  },

  /**
   * Update last activity timestamp
   * Called on user interactions to track session activity
   */
  updateLastActivity: () => {
    const { isAuthenticated } = get();

    if (!isAuthenticated) {
      return;
    }

    set({ lastActivityAt: Date.now() });

    // Reset session timeout
    get().startSessionTimeout();
  },

  /**
   * Check session validity
   * Logs out user if session has expired
   */
  checkSession: () => {
    const { lastActivityAt, isAuthenticated } = get();

    if (!isAuthenticated || !lastActivityAt) {
      return;
    }

    const now = Date.now();
    const timeSinceLastActivity = now - lastActivityAt;

    if (timeSinceLastActivity >= SESSION_TIMEOUT) {
      console.log('Session expired due to inactivity');
      get().logout();
    }
  },

  /**
   * Start session timeout tracking
   * Sets up automatic logout after SESSION_TIMEOUT period of inactivity
   */
  startSessionTimeout: () => {
    const { sessionTimeoutId } = get();

    // Clear existing timeout
    if (sessionTimeoutId) {
      clearTimeout(sessionTimeoutId);
    }

    // Set new timeout
    const timeoutId = setTimeout(() => {
      console.log('Session timeout reached, logging out');
      get().logout();
    }, SESSION_TIMEOUT);

    set({ sessionTimeoutId: timeoutId });
  },

  /**
   * Restore session from secure storage
   * Called on app startup to restore authenticated session
   */
  restoreSession: async () => {
    set({ isLoading: true });

    try {
      const accessToken = await getSecureItem('accessToken');
      const refreshToken = await getSecureItem('refreshToken');
      const expiresAtStr = await getSecureItem('tokenExpiresAt');

      if (!accessToken || !refreshToken || !expiresAtStr) {
        set({ isLoading: false });
        return;
      }

      const expiresAt = parseInt(expiresAtStr, 10);
      const now = Date.now();

      // Check if token is expired
      if (now >= expiresAt) {
        // Token expired, try to refresh
        try {
          const newTokens = await authApi.refreshToken(refreshToken);

          await setSecureItem('accessToken', newTokens.accessToken);
          await setSecureItem('refreshToken', newTokens.refreshToken);
          await setSecureItem('tokenExpiresAt', newTokens.expiresAt.toString());

          // Fetch user profile
          const user = await userApi.getProfile();

          set({
            user,
            tokens: newTokens,
            isAuthenticated: true,
            isLoading: false,
            lastActivityAt: Date.now(),
          });

          get().startSessionTimeout();
        } catch (error) {
          console.error('Token refresh failed during session restore:', error);
          await get().logout();
        }
      } else {
        // Token still valid, fetch user profile
        const tokens: AuthTokens = {
          accessToken,
          refreshToken,
          expiresAt,
        };

        try {
          const user = await userApi.getProfile();

          set({
            user,
            tokens,
            isAuthenticated: true,
            isLoading: false,
            lastActivityAt: Date.now(),
          });

          get().startSessionTimeout();
        } catch (error) {
          console.error('Failed to fetch user profile during session restore:', error);
          await get().logout();
        }
      }
    } catch (error) {
      console.error('Session restore failed:', error);
      set({ isLoading: false });
      await get().logout();
    }
  },
}));

