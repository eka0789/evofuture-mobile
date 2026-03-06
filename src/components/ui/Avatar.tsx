import React from 'react';
import { View, Image, Text, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

/**
 * Avatar component props
 * Requirement 1.6: Implement Avatar component with fallback
 */
export interface AvatarProps {
  imageUrl?: string;
  name: string;
  size?: 'small' | 'medium' | 'large';
  onPress?: () => void;
  accessibilityLabel?: string;
}

/**
 * Avatar Component
 * Requirement 1.6: Create reusable avatar with fallback
 * Requirement 22.1: Implement proper accessibility labels
 */
export const Avatar: React.FC<AvatarProps> = ({
  imageUrl,
  name,
  size = 'medium',
  onPress,
  accessibilityLabel,
}) => {
  const { theme } = useTheme();

  const getSize = () => {
    switch (size) {
      case 'small':
        return 32;
      case 'large':
        return 64;
      case 'medium':
      default:
        return 48;
    }
  };

  const getFontSize = () => {
    switch (size) {
      case 'small':
        return theme.typography.fontSize.sm;
      case 'large':
        return theme.typography.fontSize.xl;
      case 'medium':
      default:
        return theme.typography.fontSize.md;
    }
  };

  const avatarSize = getSize();

  const containerStyle: ViewStyle = {
    width: avatarSize,
    height: avatarSize,
    borderRadius: avatarSize / 2,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  };

  const textStyle: TextStyle = {
    color: '#FFFFFF',
    fontSize: getFontSize(),
    fontWeight: theme.typography.fontWeight.semibold,
  };

  // Get initials from name
  const getInitials = (name: string): string => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const content = imageUrl ? (
    <Image
      source={{ uri: imageUrl }}
      style={{ width: avatarSize, height: avatarSize }}
      accessibilityIgnoresInvertColors
    />
  ) : (
    <Text style={textStyle}>{getInitials(name)}</Text>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        style={containerStyle}
        onPress={onPress}
        accessible={true}
        accessibilityLabel={accessibilityLabel || `${name}'s avatar`}
        accessibilityRole="imagebutton"
      >
        {content}
      </TouchableOpacity>
    );
  }

  return (
    <View
      style={containerStyle}
      accessible={true}
      accessibilityLabel={accessibilityLabel || `${name}'s avatar`}
      accessibilityRole="image"
    >
      {content}
    </View>
  );
};
