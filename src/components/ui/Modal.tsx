import React, { useEffect } from 'react';
import {
  View,
  Text,
  Modal as RNModal,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

/**
 * Modal component props
 * Requirement 18.3: Implement Modal component with animations
 */
export interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  showCloseButton?: boolean;
  animationType?: 'fade' | 'slide' | 'none';
}

/**
 * Modal Component
 * Requirement 18.3: Create modal with animations
 */
export const Modal: React.FC<ModalProps> = ({
  visible,
  onClose,
  title,
  children,
  showCloseButton = true,
  animationType = 'fade',
}) => {
  const { theme } = useTheme();
  const scaleAnim = React.useRef(new Animated.Value(0.9)).current;
  const opacityAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 0.9,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, scaleAnim, opacityAnim]);

  const overlayStyle: ViewStyle = {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.md,
  };

  const containerStyle: ViewStyle = {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    width: '100%',
    maxWidth: 400,
    ...theme.shadows.lg,
  };

  const headerStyle: ViewStyle = {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  };

  const titleStyle: TextStyle = {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
  };

  const closeButtonStyle: ViewStyle = {
    padding: theme.spacing.xs,
  };

  const closeTextStyle: TextStyle = {
    fontSize: theme.typography.fontSize.xl,
    color: theme.colors.textSecondary,
  };

  return (
    <RNModal
      visible={visible}
      transparent
      animationType={animationType}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <TouchableOpacity
        style={overlayStyle}
        activeOpacity={1}
        onPress={onClose}
      >
        <Animated.View
          style={[
            containerStyle,
            {
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim,
            },
          ]}
          onStartShouldSetResponder={() => true}
        >
          {(title || showCloseButton) && (
            <View style={headerStyle}>
              {title && <Text style={titleStyle}>{title}</Text>}
              {showCloseButton && (
                <TouchableOpacity
                  style={closeButtonStyle}
                  onPress={onClose}
                  accessible={true}
                  accessibilityLabel="Close modal"
                  accessibilityRole="button"
                >
                  <Text style={closeTextStyle}>×</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
          {children}
        </Animated.View>
      </TouchableOpacity>
    </RNModal>
  );
};
