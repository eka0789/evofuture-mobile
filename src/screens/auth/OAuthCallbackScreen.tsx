/**
 * OAuth Callback Screen
 * 
 * Handles OAuth authentication callbacks from OAuth providers
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuthStore } from '../../stores/authStore';
import { AuthStackScreenProps } from '../../navigation/types';

type Props = AuthStackScreenProps<'OAuthCallback'>;

const OAuthCallbackScreen: React.FC<Props> = ({ route, navigation }) => {
  const { theme } = useTheme();
  const { signInWithOAuth } = useAuthStore();
  const { provider, code } = route.params;

  useEffect(() => {
    handleOAuthCallback();
  }, []);

  const handleOAuthCallback = async () => {
    try {
      // In a real implementation, you would exchange the code for an access token
      // For now, we'll use the code as the access token (this is a placeholder)
      await signInWithOAuth(provider as 'google', code);

      // Navigation will be handled automatically by RootNavigator
      // when isAuthenticated becomes true
    } catch (error: any) {
      console.error('OAuth callback error:', error);
      // Navigate back to sign in with error
      navigation.navigate('SignIn');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <Text style={[styles.text, { color: theme.colors.text }]}>
        Completing authentication with {provider}...
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  text: {
    marginTop: 16,
    fontSize: 16,
  },
});

export default OAuthCallbackScreen;
