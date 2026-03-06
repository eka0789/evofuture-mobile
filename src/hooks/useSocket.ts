import { useEffect, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { socketClient } from '../services/socket/client';
import { setupSocketEventHandlers, cleanupSocketEventHandlers } from '../services/socket/events';

/**
 * React hook for WebSocket connection management
 *
 * This hook automatically:
 * - Connects to WebSocket when component mounts (if authenticated)
 * - Sets up event handlers
 * - Disconnects when app goes to background
 * - Reconnects when app returns to foreground
 * - Cleans up on unmount
 *
 * Note: This is a basic implementation. Full implementation with auth store
 * integration will be completed in Task 12.1
 *
 * @returns Object with connection status and emit function
 */
export const useSocket = () => {
  const [isConnected, setIsConnected] = useState(false);

  // TODO: Get authentication state from auth store (Task 3.1)
  // const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAuthenticated = true; // Placeholder for now

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    // Connect and set up event handlers
    const initializeSocket = async () => {
      try {
        await socketClient.connect();
        setupSocketEventHandlers();
        setIsConnected(socketClient.isConnected());
      } catch (error) {
        console.error('Failed to initialize WebSocket:', error);
        setIsConnected(false);
      }
    };

    initializeSocket();

    // Handle app state changes (background/foreground)
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        // App came to foreground, reconnect
        console.log('App active, reconnecting WebSocket...');
        socketClient.connect().then(() => {
          setIsConnected(socketClient.isConnected());
        });
      } else if (nextAppState === 'background') {
        // App went to background, disconnect
        console.log('App backgrounded, disconnecting WebSocket...');
        socketClient.disconnect();
        setIsConnected(false);
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    // Cleanup on unmount
    return () => {
      cleanupSocketEventHandlers();
      socketClient.disconnect();
      subscription.remove();
      setIsConnected(false);
    };
  }, [isAuthenticated]);

  return {
    isConnected,
    emit: socketClient.emit.bind(socketClient),
  };
};
