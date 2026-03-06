import React from 'react';
import { View, ActivityIndicator, Text, ViewStyle, TextStyle, StyleSheet } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

/**
 * LoadingSpinner component props
 * Requirement 18.3: Implement LoadingSpinner component
 */
export interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  color?: string;
  fullScreen?: boolean;
  message?: string;
  style?: ViewStyle;
}

/**
 * LoadingSpinner Component
 * Requirement 18.3: Display loading states for all asynchronous operations
 */
export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'large',
  color,
  fullScreen = false,
  message,
  style,
}) => {
  const { theme } = useTheme();

  const containerStyle: ViewStyle = fullScreen
    ? {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999,
      }
    : {
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing.lg,
        ...style,
      };

  const messageStyle: TextStyle = {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.fontSize.md,
    color: fullScreen ? '#FFFFFF' : theme.colors.text,
    textAlign: 'center',
  };

  return (
    <View style={containerStyle} accessible={true} accessibilityLabel="Loading">
      <ActivityIndicator
        size={size}
        color={color || (fullScreen ? '#FFFFFF' : theme.colors.primary)}
      />
      {message && <Text style={messageStyle}>{message}</Text>}
    </View>
  );
};
