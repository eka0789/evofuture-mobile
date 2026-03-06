import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Platform, Alert } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { useTheme } from '../../contexts/ThemeContext';
import { Button } from '../ui/Button';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface BiometricAuthProps {
  onSuccess: () => void;
  onFallback: () => void;
  onCancel?: () => void;
}

export const BiometricAuth: React.FC<BiometricAuthProps> = ({
  onSuccess,
  onFallback,
  onCancel,
}) => {
  const { theme } = useTheme();
  const [isAvailable, setIsAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<string>('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  useEffect(() => {
    checkBiometricAvailability();
  }, []);

  const checkBiometricAvailability = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      if (!compatible) {
        setIsAvailable(false);
        return;
      }

      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!enrolled) {
        setIsAvailable(false);
        return;
      }

      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      
      let typeName = 'Biometric';
      if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        typeName = Platform.OS === 'ios' ? 'Face ID' : 'Face Recognition';
      } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        typeName = Platform.OS === 'ios' ? 'Touch ID' : 'Fingerprint';
      } else if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        typeName = 'Iris';
      }

      setBiometricType(typeName);
      setIsAvailable(true);
    } catch (error) {
      console.error('Error checking biometric availability:', error);
      setIsAvailable(false);
    }
  };

  const handleBiometricAuth = async () => {
    if (!isAvailable) {
      onFallback();
      return;
    }

    setIsAuthenticating(true);

    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to continue',
        cancelLabel: 'Cancel',
        fallbackLabel: 'Use Password',
        disableDeviceFallback: false,
      });

      if (result.success) {
        onSuccess();
      } else {
        // User cancelled or authentication failed
        if (result.error === 'user_cancel') {
          onCancel?.();
        } else if (result.error === 'user_fallback') {
          onFallback();
        } else {
          Alert.alert(
            'Authentication Failed',
            'Please try again or use your password.',
            [
              { text: 'Try Again', onPress: handleBiometricAuth },
              { text: 'Use Password', onPress: onFallback },
            ]
          );
        }
      }
    } catch (error: any) {
      console.error('Biometric authentication error:', error);
      Alert.alert(
        'Authentication Error',
        'An error occurred during authentication. Please use your password.',
        [{ text: 'OK', onPress: onFallback }]
      );
    } finally {
      setIsAuthenticating(false);
    }
  };

  if (!isAvailable) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>
          {biometricType.includes('Face') ? '👤' : '👆'}
        </Text>
      </View>

      <Text style={[styles.title, { color: theme.colors.text }]}>
        Use {biometricType}
      </Text>

      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        Authenticate quickly and securely
      </Text>

      <Button
        title={`Authenticate with ${biometricType}`}
        onPress={handleBiometricAuth}
        loading={isAuthenticating}
        disabled={isAuthenticating}
        variant="primary"
        size="large"
        fullWidth
        accessibilityLabel={`Authenticate with ${biometricType}`}
        accessibilityHint="Opens biometric authentication prompt"
      />

      <TouchableOpacity
        onPress={onFallback}
        style={styles.fallbackButton}
        disabled={isAuthenticating}
        accessibilityRole="button"
        accessibilityLabel="Use password instead"
        accessibilityHint="Opens password authentication"
      >
        <Text style={[styles.fallbackText, { color: theme.colors.primary }]}>
          Use Password Instead
        </Text>
      </TouchableOpacity>
    </View>
  );
};

/**
 * Hook to check if biometric authentication is enabled for the user
 */
export const useBiometricEnabled = () => {
  const [isEnabled, setIsEnabled] = useState(false);

  useEffect(() => {
    checkBiometricEnabled();
  }, []);

  const checkBiometricEnabled = async () => {
    try {
      const enabled = await AsyncStorage.getItem('biometric_enabled');
      setIsEnabled(enabled === 'true');
    } catch (error) {
      console.error('Error checking biometric enabled:', error);
      setIsEnabled(false);
    }
  };

  const setBiometricEnabled = async (enabled: boolean) => {
    try {
      await AsyncStorage.setItem('biometric_enabled', enabled.toString());
      setIsEnabled(enabled);
    } catch (error) {
      console.error('Error setting biometric enabled:', error);
    }
  };

  return { isEnabled, setBiometricEnabled, refresh: checkBiometricEnabled };
};

/**
 * Hook to check if biometric hardware is available
 */
export const useBiometricAvailable = () => {
  const [isAvailable, setIsAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<string>('');

  useEffect(() => {
    checkAvailability();
  }, []);

  const checkAvailability = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      if (!compatible) {
        setIsAvailable(false);
        return;
      }

      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!enrolled) {
        setIsAvailable(false);
        return;
      }

      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      
      let typeName = 'Biometric';
      if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        typeName = Platform.OS === 'ios' ? 'Face ID' : 'Face Recognition';
      } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        typeName = Platform.OS === 'ios' ? 'Touch ID' : 'Fingerprint';
      } else if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        typeName = 'Iris';
      }

      setBiometricType(typeName);
      setIsAvailable(true);
    } catch (error) {
      console.error('Error checking biometric availability:', error);
      setIsAvailable(false);
    }
  };

  return { isAvailable, biometricType, refresh: checkAvailability };
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 16,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  icon: {
    fontSize: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 8,
  },
  fallbackButton: {
    marginTop: 8,
    paddingVertical: 8,
  },
  fallbackText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
