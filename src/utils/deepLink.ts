/**
 * Deep Link Utilities
 * 
 * Utilities for parsing and handling deep links
 */

export interface DeepLinkParams {
  screen?: string;
  params?: Record<string, any>;
}

/**
 * Parse a deep link URL and extract navigation parameters
 */
export const parseDeepLink = (url: string): DeepLinkParams | null => {
  try {
    const urlObj = new URL(url);
    const path = urlObj.pathname;
    const searchParams = Object.fromEntries(urlObj.searchParams);

    // Team invitation links
    if (path.match(/^\/team\/invite\/(.+)$/)) {
      const token = path.split('/').pop();
      return {
        screen: 'TeamDetail',
        params: { inviteToken: token, ...searchParams },
      };
    }

    // Organization invitation links
    if (path.match(/^\/organization\/(.+)\/invite$/)) {
      const orgId = path.split('/')[2];
      return {
        screen: 'OrganizationDetail',
        params: { orgId, invite: true, ...searchParams },
      };
    }

    // Notification links
    if (path.match(/^\/notifications\/(.+)$/)) {
      const notificationId = path.split('/').pop();
      return {
        screen: 'NotificationDetail',
        params: { notificationId, ...searchParams },
      };
    }

    // Team detail links
    if (path.match(/^\/teams\/(.+)$/)) {
      const teamId = path.split('/').pop();
      return {
        screen: 'TeamDetail',
        params: { teamId, ...searchParams },
      };
    }

    // Organization detail links
    if (path.match(/^\/organizations\/(.+)$/)) {
      const orgId = path.split('/').pop();
      return {
        screen: 'OrganizationDetail',
        params: { orgId, ...searchParams },
      };
    }

    // Profile link
    if (path === '/profile') {
      return {
        screen: 'Profile',
        params: searchParams,
      };
    }

    // Dashboard (default)
    if (path === '/' || path === '/dashboard') {
      return {
        screen: 'Dashboard',
        params: searchParams,
      };
    }

    return null;
  } catch (error) {
    console.error('Error parsing deep link:', error);
    return null;
  }
};

/**
 * Check if a deep link requires authentication
 */
export const requiresAuth = (url: string): boolean => {
  const publicPaths = ['/welcome', '/signin', '/signup', '/auth/callback'];
  
  try {
    const urlObj = new URL(url);
    const path = urlObj.pathname;
    
    return !publicPaths.some(publicPath => path.startsWith(publicPath));
  } catch (error) {
    return true; // Default to requiring auth if parsing fails
  }
};

/**
 * Store a pending deep link to be handled after authentication
 */
export const storePendingDeepLink = async (url: string): Promise<void> => {
  try {
    const AsyncStorage = await import('@react-native-async-storage/async-storage');
    await AsyncStorage.default.setItem('pendingDeepLink', url);
  } catch (error) {
    console.error('Error storing pending deep link:', error);
  }
};

/**
 * Retrieve and clear the pending deep link
 */
export const getPendingDeepLink = async (): Promise<string | null> => {
  try {
    const AsyncStorage = await import('@react-native-async-storage/async-storage');
    const url = await AsyncStorage.default.getItem('pendingDeepLink');
    if (url) {
      await AsyncStorage.default.removeItem('pendingDeepLink');
    }
    return url;
  } catch (error) {
    console.error('Error getting pending deep link:', error);
    return null;
  }
};

/**
 * Clear the pending deep link without retrieving it
 */
export const clearPendingDeepLink = async (): Promise<void> => {
  try {
    const AsyncStorage = await import('@react-native-async-storage/async-storage');
    await AsyncStorage.default.removeItem('pendingDeepLink');
  } catch (error) {
    console.error('Error clearing pending deep link:', error);
  }
};
