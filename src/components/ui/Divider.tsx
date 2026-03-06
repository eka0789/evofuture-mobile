import React from 'react';
import { View, ViewStyle } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

/**
 * Divider component props
 * Requirement 1.6: Implement Divider component
 */
export interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  thickness?: number;
  color?: string;
  style?: ViewStyle;
}

/**
 * Divider Component
 * Requirement 1.6: Create reusable divider
 */
export const Divider: React.FC<DividerProps> = ({
  orientation = 'horizontal',
  thickness = 1,
  color,
  style,
}) => {
  const { theme } = useTheme();

  const dividerStyle: ViewStyle = {
    backgroundColor: color || theme.colors.border,
    ...(orientation === 'horizontal'
      ? {
          height: thickness,
          width: '100%',
        }
      : {
          width: thickness,
          height: '100%',
        }),
    ...style,
  };

  return <View style={dividerStyle} />;
};
