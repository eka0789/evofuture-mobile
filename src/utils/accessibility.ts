import { AccessibilityInfo, Platform } from 'react-native';

/**
 * Accessibility Utilities
 * Requirement 22.1: Implement proper accessibility labels for all interactive elements
 * Requirement 22.3: Maintain minimum touch target sizes of 44x44 points
 */

/**
 * Minimum touch target size (iOS HIG and Android Material Design)
 */
export const MIN_TOUCH_TARGET_SIZE = 44;

/**
 * Announce message for screen readers
 * Requirement 22.2: Support screen readers (VoiceOver on iOS, TalkBack on Android)
 * 
 * @param message - Message to announce
 */
export const announceForAccessibility = (message: string): void => {
  AccessibilityInfo.announceForAccessibility(message);
};

/**
 * Check if screen reader is enabled
 * Requirement 22.2: Support screen readers
 * 
 * @returns Promise resolving to boolean indicating if screen reader is enabled
 */
export const isScreenReaderEnabled = async (): Promise<boolean> => {
  try {
    return await AccessibilityInfo.isScreenReaderEnabled();
  } catch (error) {
    console.error('Error checking screen reader status:', error);
    return false;
  }
};

/**
 * Check if reduce motion is enabled
 * 
 * @returns Promise resolving to boolean indicating if reduce motion is enabled
 */
export const isReduceMotionEnabled = async (): Promise<boolean> => {
  try {
    return await AccessibilityInfo.isReduceMotionEnabled();
  } catch (error) {
    console.error('Error checking reduce motion status:', error);
    return false;
  }
};

/**
 * Get accessibility props helper
 * Requirement 22.1: Implement accessibility props helper function
 * 
 * @param label - Accessibility label
 * @param hint - Accessibility hint (optional)
 * @param role - Accessibility role (optional)
 * @returns Object with accessibility props
 */
export const getAccessibilityProps = (
  label: string,
  hint?: string,
  role?: string
) => ({
  accessible: true,
  accessibilityLabel: label,
  accessibilityHint: hint,
  accessibilityRole: role as any,
});

/**
 * Validate touch target size
 * Requirement 22.3: Create touch target size validation
 * 
 * @param width - Width of the touch target
 * @param height - Height of the touch target
 * @returns Boolean indicating if touch target meets minimum size requirements
 */
export const validateTouchTargetSize = (
  width: number,
  height: number
): boolean => {
  return width >= MIN_TOUCH_TARGET_SIZE && height >= MIN_TOUCH_TARGET_SIZE;
};

/**
 * Get minimum touch target padding
 * Calculates padding needed to meet minimum touch target size
 * 
 * @param currentSize - Current size of the element
 * @returns Padding needed to meet minimum size
 */
export const getMinTouchTargetPadding = (currentSize: number): number => {
  if (currentSize >= MIN_TOUCH_TARGET_SIZE) {
    return 0;
  }
  return Math.ceil((MIN_TOUCH_TARGET_SIZE - currentSize) / 2);
};

/**
 * Create accessible hit slop for small touch targets
 * Requirement 22.3: Ensure minimum touch target sizes
 * 
 * @param width - Current width of the element
 * @param height - Current height of the element
 * @returns Hit slop object for TouchableOpacity/TouchableHighlight
 */
export const getAccessibleHitSlop = (
  width: number,
  height: number
): { top: number; bottom: number; left: number; right: number } => {
  const horizontalPadding = getMinTouchTargetPadding(width);
  const verticalPadding = getMinTouchTargetPadding(height);

  return {
    top: verticalPadding,
    bottom: verticalPadding,
    left: horizontalPadding,
    right: horizontalPadding,
  };
};

/**
 * Format accessibility label for lists
 * 
 * @param itemName - Name of the item
 * @param index - Index of the item (1-based)
 * @param total - Total number of items
 * @returns Formatted accessibility label
 */
export const formatListItemLabel = (
  itemName: string,
  index: number,
  total: number
): string => {
  return `${itemName}, ${index} of ${total}`;
};

/**
 * Format accessibility label for buttons with state
 * 
 * @param label - Button label
 * @param isSelected - Whether button is selected
 * @param isDisabled - Whether button is disabled
 * @returns Formatted accessibility label
 */
export const formatButtonLabel = (
  label: string,
  isSelected?: boolean,
  isDisabled?: boolean
): string => {
  let formattedLabel = label;
  
  if (isSelected) {
    formattedLabel += ', selected';
  }
  
  if (isDisabled) {
    formattedLabel += ', disabled';
  }
  
  return formattedLabel;
};

/**
 * Get platform-specific accessibility traits
 * 
 * @param traits - Array of trait names
 * @returns Platform-specific accessibility traits
 */
export const getAccessibilityTraits = (
  traits: string[]
): string[] | undefined => {
  if (Platform.OS === 'ios') {
    return traits;
  }
  return undefined;
};

/**
 * Create accessible form field props
 * 
 * @param label - Field label
 * @param error - Error message (optional)
 * @param required - Whether field is required
 * @returns Accessibility props for form field
 */
export const getFormFieldAccessibilityProps = (
  label: string,
  error?: string,
  required?: boolean
) => {
  let accessibilityLabel = label;
  
  if (required) {
    accessibilityLabel += ', required';
  }
  
  if (error) {
    accessibilityLabel += `, error: ${error}`;
  }

  return {
    accessible: true,
    accessibilityLabel,
    accessibilityRequired: required,
    accessibilityInvalid: !!error,
  };
};

/**
 * Hook to listen for screen reader changes
 * 
 * @param callback - Callback function to execute when screen reader state changes
 * @returns Cleanup function
 */
export const subscribeToScreenReaderChanges = (
  callback: (enabled: boolean) => void
): (() => void) => {
  const subscription = AccessibilityInfo.addEventListener(
    'screenReaderChanged',
    callback
  );

  return () => {
    subscription.remove();
  };
};

/**
 * Hook to listen for reduce motion changes
 * 
 * @param callback - Callback function to execute when reduce motion state changes
 * @returns Cleanup function
 */
export const subscribeToReduceMotionChanges = (
  callback: (enabled: boolean) => void
): (() => void) => {
  const subscription = AccessibilityInfo.addEventListener(
    'reduceMotionChanged',
    callback
  );

  return () => {
    subscription.remove();
  };
};
