import React from 'react';
import { View, Text, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

/**
 * Chip component props
 * Requirement 1.6: Implement Chip component for tags
 */
export interface ChipProps {
  label: string;
  onPress?: () => void;
  onDelete?: () => void;
  variant?: 'filled' | 'outlined';
  color?: 'primary' | 'secondary' | 'success' | 'error' | 'warning';
  icon?: React.ReactNode;
  deleteIcon?: React.ReactNode;
  style?: ViewStyle;
}

/**
 * Chip Component
 * Requirement 1.6: Create reusable chip for tags
 */
export const Chip: React.FC<ChipProps> = ({
  label,
  onPress,
  onDelete,
  variant = 'filled',
  color = 'primary',
  icon,
  deleteIcon,
  style,
}) => {
  const { theme } = useTheme();

  const getColor = () => {
    switch (color) {
      case 'secondary':
        return theme.colors.secondary;
      case 'success':
        return theme.colors.success;
      case 'error':
        return theme.colors.error;
      case 'warning':
        return theme.colors.warning;
      case 'primary':
      default:
        return theme.colors.primary;
    }
  };

  const chipColor = getColor();

  const containerStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
    backgroundColor: variant === 'filled' ? chipColor : 'transparent',
    borderWidth: variant === 'outlined' ? 1 : 0,
    borderColor: chipColor,
    ...style,
  };

  const textStyle: TextStyle = {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.medium,
    color: variant === 'filled' ? '#FFFFFF' : chipColor,
    marginLeft: icon ? theme.spacing.xs : 0,
    marginRight: deleteIcon || onDelete ? theme.spacing.xs : 0,
  };

  const content = (
    <>
      {icon && <View>{icon}</View>}
      <Text style={textStyle}>{label}</Text>
      {(deleteIcon || onDelete) && (
        <TouchableOpacity
          onPress={onDelete}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessible={true}
          accessibilityLabel={`Delete ${label}`}
          accessibilityRole="button"
        >
          {deleteIcon || <Text style={textStyle}>×</Text>}
        </TouchableOpacity>
      )}
    </>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        style={containerStyle}
        onPress={onPress}
        accessible={true}
        accessibilityLabel={label}
        accessibilityRole="button"
      >
        {content}
      </TouchableOpacity>
    );
  }

  return (
    <View style={containerStyle} accessible={true} accessibilityLabel={label}>
      {content}
    </View>
  );
};
