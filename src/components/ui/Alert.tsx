import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { Button } from './Button';
import { Modal } from './Modal';

/**
 * Alert component props
 * Requirement 18.3: Implement Alert dialog component
 */
export interface AlertProps {
  visible: boolean;
  title?: string;
  message: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
  variant?: 'info' | 'success' | 'warning' | 'error';
}

/**
 * Alert Component
 * Requirement 18.3: Create alert dialog
 */
export const Alert: React.FC<AlertProps> = ({
  visible,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'OK',
  cancelText = 'Cancel',
  variant = 'info',
}) => {
  const { theme } = useTheme();

  const getIconColor = () => {
    switch (variant) {
      case 'success':
        return theme.colors.success;
      case 'warning':
        return theme.colors.warning;
      case 'error':
        return theme.colors.error;
      case 'info':
      default:
        return theme.colors.info;
    }
  };

  const messageStyle: TextStyle = {
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.text,
    marginBottom: theme.spacing.lg,
    lineHeight: 24,
  };

  const buttonContainerStyle: ViewStyle = {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: theme.spacing.sm,
  };

  const handleConfirm = () => {
    onConfirm?.();
  };

  const handleCancel = () => {
    onCancel?.();
  };

  return (
    <Modal
      visible={visible}
      onClose={handleCancel}
      title={title}
      showCloseButton={false}
    >
      <Text style={messageStyle}>{message}</Text>
      <View style={buttonContainerStyle}>
        {onCancel && (
          <Button
            title={cancelText}
            onPress={handleCancel}
            variant="outline"
            size="medium"
          />
        )}
        {onConfirm && (
          <Button
            title={confirmText}
            onPress={handleConfirm}
            variant="primary"
            size="medium"
          />
        )}
      </View>
    </Modal>
  );
};
