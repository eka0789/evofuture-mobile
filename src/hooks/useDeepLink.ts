/**
 * Deep Link Hook
 * 
 * Custom hook for handling deep links with authentication checks
 */

import { useEffect } from 'react';
import { Linking } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../stores/authStore';
import {
  parseDeepLink,
  requiresAuth,
  storePendingDeepLink,
  getPendingDeepLink,
} from '../utils/deepLink';

export const useDeepLink = () => {
  const navigation = useNavigation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    // Handle initial URL when app is opened from a deep link
    const handleInitialURL = async () => {
      const initialUrl = await Linking.getInitialURL();
      if (initialUrl) {
        handleDeepLink(initialUrl);
      }
    };

    // Handle URL when app is already open
    const handleURLChange = (event: { url: string }) => {
      handleDeepLink(event.url);
    };

    handleInitialURL();

    const subscription = Linking.addEventListener('url', handleURLChange);

    return () => {
      subscription.remove();
    };
  }, [isAuthenticated]);

  const handleDeepLink = async (url: string) => {
    console.log('Handling deep link:', url);

    // Check if the link requires authentication
    if (requiresAuth(url) && !isAuthenticated) {
      console.log('Deep link requires auth, storing for later');
      await storePendingDeepLink(url);
      return;
    }

    // Parse the deep link
    const linkParams = parseDeepLink(url);
    
    if (!linkParams) {
      console.warn('Could not parse deep link:', url);
      // Navigate to home screen as fallback
      if (isAuthenticated) {
        navigation.navigate('App' as never, { screen: 'HomeTab' } as never);
      }
      return;
    }

    // Navigate to the appropriate screen
    try {
      if (linkParams.screen) {
        navigation.navigate(linkParams.screen as never, linkParams.params as never);
      }
    } catch (error) {
      console.error('Error navigating from deep link:', error);
      // Navigate to home screen as fallback
      if (isAuthenticated) {
        navigation.navigate('App' as never, { screen: 'HomeTab' } as never);
      }
    }
  };

  return {
    handleDeepLink,
  };
};
