/**
 * Root Navigator
 * 
 * Main navigation container that switches between Auth and App navigators
 * based on authentication state
 */

import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../stores/authStore';
import { RootStackParamList } from './types';
import linking from './linking';
import AuthNavigator from './AuthNavigator';
import AppNavigator from './AppNavigator';
import { getPendingDeepLink, parseDeepLink } from '../utils/deepLink';

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator: React.FC = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const navigationRef = React.useRef<any>(null);

  // Handle pending deep links after authentication
  useEffect(() => {
    if (isAuthenticated && navigationRef.current) {
      const handlePendingDeepLink = async () => {
        const pendingUrl = await getPendingDeepLink();
        if (pendingUrl && navigationRef.current?.isReady()) {
          console.log('Handling pending deep link:', pendingUrl);
          
          // Parse and navigate to the deep link
          const linkParams = parseDeepLink(pendingUrl);
          if (linkParams && linkParams.screen) {
            // Small delay to ensure navigation is ready
            setTimeout(() => {
              try {
                navigationRef.current?.navigate(linkParams.screen as never, linkParams.params as never);
              } catch (error) {
                console.error('Error navigating from pending deep link:', error);
              }
            }, 100);
          }
        }
      };
      
      handlePendingDeepLink();
    }
  }, [isAuthenticated]);

  return (
    <NavigationContainer
      ref={navigationRef}
      linking={linking}
      fallback={<></>}
      onReady={() => {
        console.log('Navigation container ready');
      }}
    >
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'fade',
        }}
      >
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : (
          <Stack.Screen name="App" component={AppNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;
