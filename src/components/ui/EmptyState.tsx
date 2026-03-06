import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { Button } from './Button';

/**
 * EmptyState component props
 * Requirement 18.3: Implement EmptyState component
 */
export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: ViewStyle;
}

/**
 * EmptyState Component
 * Requirement 18.3: Create empty state component
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  message,
  actionLabel,
  onAction,
  style,
}) => {
  const { theme } = useTheme();

  const containerStyle: ViewStyle = {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
    ...style,
  };

  const iconContainerStyle: ViewStyle = {
    marginBottom: theme.spacing.lg,
  };

  const titleStyle: TextStyle = {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  };

  const messageStyle: TextStyle = {
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
    lineHeight: 24,
  };

  return (
    <View style={containerStyle}>
      {icon && <View style={iconContainerStyle}>{icon}</View>}
      <Text style={titleStyle}>{title}</Text>
      <Text style={messageStyle}>{message}</Text>
      {actionLabel && onAction && (
        <Button
          title={actionLabel}
          onPress={onAction}
          variant="primary"
          size="medium"
        />
      )}
    </View>
  );
};
