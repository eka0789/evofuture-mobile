import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useUIStore } from '../../stores/uiStore';

/**
 * Toast Component
 * Requirement 18.3: Implement Toast notification system
 * Requirement 18.4: Display success confirmations
 */
export const Toast: React.FC = () => {
  const { theme } = useTheme();
  const toast = useUIStore((state) => state.toast);
  const hideToast = useUIStore((state) => state.hideToast);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (toast.isVisible) {
      // Fade in
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();

      // Auto hide after duration
      const timer = setTimeout(() => {
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => {
          hideToast();
        });
      }, toast.duration || 3000);

      return () => clearTimeout(timer);
    }
  }, [toast.isVisible, toast.duration, fadeAnim, hideToast]);

  if (!toast.isVisible) {
    return null;
  }

  const getBackgroundColor = () => {
    switch (toast.type) {
      case 'success':
        return theme.colors.success;
      case 'error':
        return theme.colors.error;
      case 'warning':
        return theme.colors.warning;
      case 'info':
      default:
        return theme.colors.info;
    }
  };

  const containerStyle: ViewStyle = {
    position: 'absolute',
    top: 50,
    left: theme.spacing.md,
    right: theme.spacing.md,
    backgroundColor: getBackgroundColor(),
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    ...theme.shadows.md,
    zIndex: 10000,
  };

  const textStyle: TextStyle = {
    color: '#FFFFFF',
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.medium,
  };

  return (
    <Animated.View
      style={[containerStyle, { opacity: fadeAnim }]}
      accessible={true}
      accessibilityLabel={toast.message}
      accessibilityLiveRegion="polite"
    >
      <Text style={textStyle}>{toast.message}</Text>
    </Animated.View>
  );
};
