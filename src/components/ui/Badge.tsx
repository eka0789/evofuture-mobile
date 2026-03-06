import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

/**
 * Badge component props
 * Requirement 1.6: Implement Badge component for counts
 */
export interface BadgeProps {
  count: number;
  variant?: 'primary' | 'error' | 'success' | 'warning';
  size?: 'small' | 'medium';
  maxCount?: number;
  style?: ViewStyle;
}

/**
 * Badge Component
 * Requirement 1.6: Create reusable badge for counts
 */
export const Badge: React.FC<BadgeProps> = ({
  count,
  variant = 'primary',
  size = 'medium',
  maxCount = 99,
  style,
}) => {
  const { theme } = useTheme();

  const getBackgroundColor = () => {
    switch (variant) {
      case 'error':
        return theme.colors.error;
      case 'success':
        return theme.colors.success;
      case 'warning':
        return theme.colors.warning;
      case 'primary':
      default:
        return theme.colors.primary;
    }
  };

  const getSize = () => {
    return size === 'small' ? 16 : 20;
  };

  const badgeSize = getSize();

  const containerStyle: ViewStyle = {
    minWidth: badgeSize,
    height: badgeSize,
    borderRadius: badgeSize / 2,
    backgroundColor: getBackgroundColor(),
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: count > 9 ? theme.spacing.xs : 0,
    ...style,
  };

  const textStyle: TextStyle = {
    color: '#FFFFFF',
    fontSize: size === 'small' ? theme.typography.fontSize.xs : theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.bold,
  };

  const displayCount = count > maxCount ? `${maxCount}+` : count.toString();

  if (count === 0) {
    return null;
  }

  return (
    <View style={containerStyle} accessible={true} accessibilityLabel={`${count} notifications`}>
      <Text style={textStyle}>{displayCount}</Text>
    </View>
  );
};
