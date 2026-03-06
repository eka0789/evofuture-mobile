import { useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useAuthStore } from '../stores/authStore';

/**
 * Hook to access authentication state and actions
 * Provides convenient access to auth store
 */
export const useAuth = () => {
  const {
    user,
    tokens,
    isAuthenticated,
    isLoading,
    signIn,
    signUp,
    signInWithOAuth,
    logout,
    refreshToken,
    setUser,
    updateLastActivity,
  } = useAuthStore();

  return {
    user,
    tokens,
    isAuthenticated,
    isLoading,
    signIn,
    signUp,
    signInWithOAuth,
    logout,
    refreshToken,
    setUser,
    updateLastActivity,
  };
};

/**
 * Hook to manage user session with activity tracking
 * Automatically tracks user activity and handles session timeout
 */
export const useSession = () => {
  const {
    user,
    isAuthenticated,
    lastActivityAt,
    updateLastActivity,
    checkSession,
    logout,
  } = useAuthStore();

  // Track app state changes for session management
  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, [isAuthenticated]);

  // Check session validity periodically
  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    // Check session every minute
    const interval = setInterval(() => {
      checkSession();
    }, 60000); // 60 seconds

    return () => {
      clearInterval(interval);
    };
  }, [isAuthenticated]);

  const handleAppStateChange = (nextAppState: AppStateStatus) => {
    if (!isAuthenticated) {
      return;
    }

    if (nextAppState === 'active') {
      // App came to foreground, check session validity
      checkSession();
    } else if (nextAppState === 'background' || nextAppState === 'inactive') {
      // App went to background, no action needed
      // Session timeout will be checked when app comes back to foreground
    }
  };

  /**
   * Track user activity
   * Call this on user interactions to keep session alive
   */
  const trackActivity = () => {
    if (isAuthenticated) {
      updateLastActivity();
    }
  };

  /**
   * Get time remaining until session expires (in milliseconds)
   */
  const getTimeUntilExpiry = (): number | null => {
    if (!isAuthenticated || !lastActivityAt) {
      return null;
    }

    const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes
    const now = Date.now();
    const timeSinceLastActivity = now - lastActivityAt;
    const timeRemaining = SESSION_TIMEOUT - timeSinceLastActivity;

    return timeRemaining > 0 ? timeRemaining : 0;
  };

  /**
   * Check if session is about to expire (within 5 minutes)
   */
  const isSessionExpiringSoon = (): boolean => {
    const timeRemaining = getTimeUntilExpiry();
    if (timeRemaining === null) {
      return false;
    }

    const FIVE_MINUTES = 5 * 60 * 1000;
    return timeRemaining <= FIVE_MINUTES && timeRemaining > 0;
  };

  /**
   * Extend session by updating activity
   */
  const extendSession = () => {
    trackActivity();
  };

  return {
    user,
    isAuthenticated,
    lastActivityAt,
    trackActivity,
    getTimeUntilExpiry,
    isSessionExpiringSoon,
    extendSession,
    logout,
  };
};

/**
 * Hook to handle authentication errors
 * Provides consistent error handling across the app
 */
export const useAuthError = () => {
  const { logout } = useAuthStore();

  const handleAuthError = async (error: any) => {
    // Check if error is authentication related
    if (
      error?.response?.status === 401 ||
      error?.message?.includes('Unauthorized') ||
      error?.message?.includes('Invalid token')
    ) {
      // Token is invalid or expired, logout user
      console.log('Authentication error detected, logging out');
      await logout();
      return true; // Indicates auth error was handled
    }

    return false; // Not an auth error
  };

  return { handleAuthError };
};

/**
 * Hook to restore session on app startup
 * Automatically restores authenticated session from secure storage
 */
export const useSessionRestore = () => {
  const { restoreSession, isLoading } = useAuthStore();

  useEffect(() => {
    restoreSession();
  }, []);

  return { isLoading };
};
