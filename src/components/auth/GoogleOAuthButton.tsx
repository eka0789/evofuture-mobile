import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuthStore } from '../../stores/authStore';
import { API_URL } from '../../constants/config';

// Required for web browser to close properly after OAuth
WebBrowser.maybeCompleteAuthSession();

interface GoogleOAuthButtonProps {
  mode?: 'signin' | 'signup';
  onError?: (error: Error) => void;
  disabled?: boolean;
}

export const GoogleOAuthButton: React.FC<GoogleOAuthButtonProps> = ({
  mode = 'signin',
  onError,
  disabled = false,
}) => {
  const { theme } = useTheme();
  const { signInWithOAuth } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);

  // Configure Google OAuth
  const [request, response, promptAsync] = Google.useAuthRequest({
    // TODO: Replace with your actual Google OAuth client IDs
    // Get these from Google Cloud Console
    expoClientId: 'YOUR_EXPO_CLIENT_ID.apps.googleusercontent.com',
    iosClientId: 'YOUR_IOS_CLIENT_ID.apps.googleusercontent.com',
    androidClientId: 'YOUR_ANDROID_CLIENT_ID.apps.googleusercontent.com',
    webClientId: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com',
  });

  React.useEffect(() => {
    if (response?.type === 'success') {
      const { authentication } = response;
      if (authentication?.accessToken) {
        handleOAuthSuccess(authentication.accessToken);
      }
    } else if (response?.type === 'error') {
      const error = new Error(response.error?.message || 'OAuth authentication failed');
      onError?.(error);
      setIsLoading(false);
    } else if (response?.type === 'dismiss' || response?.type === 'cancel') {
      setIsLoading(false);
    }
  }, [response]);

  const handleOAuthSuccess = async (accessToken: string) => {
    try {
      setIsLoading(true);
      await signInWithOAuth('google', accessToken);
    } catch (error: any) {
      console.error('OAuth sign in failed:', error);
      onError?.(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePress = async () => {
    if (disabled || isLoading) {
      return;
    }

    setIsLoading(true);
    try {
      await promptAsync();
    } catch (error: any) {
      console.error('OAuth prompt failed:', error);
      onError?.(error);
      setIsLoading(false);
    }
  };

  const buttonText = mode === 'signin' ? 'Sign in with Google' : 'Sign up with Google';

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
        (disabled || isLoading) && styles.buttonDisabled,
      ]}
      onPress={handlePress}
      disabled={disabled || isLoading || !request}
      accessibilityRole="button"
      accessibilityLabel={buttonText}
      accessibilityHint={`${mode === 'signin' ? 'Signs you in' : 'Creates an account'} using your Google account`}
      accessibilityState={{ disabled: disabled || isLoading || !request }}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color={theme.colors.primary} />
      ) : (
        <>
          <View style={styles.iconContainer}>
            <GoogleIcon />
          </View>
          <Text style={[styles.buttonText, { color: theme.colors.text }]}>
            {buttonText}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

// Google logo SVG component
const GoogleIcon: React.FC = () => (
  <View style={styles.googleIcon}>
    <Text style={styles.googleIconText}>G</Text>
  </View>
);

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 16,
    gap: 12,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  iconContainer: {
    width: 20,
    height: 20,
  },
  googleIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#4285F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleIconText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
