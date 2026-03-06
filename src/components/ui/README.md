# UI Components Library

This directory contains the complete UI component library for the Evolution Future mobile app. All components are built with accessibility, theming, and responsive design in mind.

## Theme System

### Theme Provider

The app uses a centralized theme system managed by `ThemeContext` and `uiStore`:

```tsx
import { ThemeProvider } from '../../contexts/ThemeContext';

function App() {
  return (
    <ThemeProvider>
      {/* Your app content */}
    </ThemeProvider>
  );
}
```

### Using Theme in Components

```tsx
import { useTheme } from '../../contexts/ThemeContext';

function MyComponent() {
  const { theme, themeMode, setThemeMode } = useTheme();
  
  return (
    <View style={{ backgroundColor: theme.colors.background }}>
      <Text style={{ color: theme.colors.text }}>Hello</Text>
    </View>
  );
}
```

### Theme Modes

- `light`: Light theme
- `dark`: Dark theme
- `auto`: Follows system preference

### Theme Structure

```typescript
{
  colors: {
    primary, secondary, background, surface,
    text, textSecondary, border,
    error, success, warning, info
  },
  spacing: { xs, sm, md, lg, xl, xxl },
  typography: {
    fontSize: { xs, sm, md, lg, xl, xxl, xxxl },
    fontWeight: { regular, medium, semibold, bold }
  },
  borderRadius: { sm, md, lg, xl, full },
  shadows: { sm, md, lg }
}
```

## Responsive Utilities

```tsx
import { scale, verticalScale, moderateScale, isTablet, getResponsiveValue } from '../../constants/theme';

// Scale based on screen width
const width = scale(100);

// Scale based on screen height
const height = verticalScale(50);

// Moderate scale with custom factor
const fontSize = moderateScale(16, 0.5);

// Check device type
if (isTablet()) {
  // Tablet-specific layout
}

// Get responsive value
const padding = getResponsiveValue(8, 16, 24); // small, medium, large
```

## Common UI Components

### Button

```tsx
import { Button } from './components/ui';

<Button
  title="Click Me"
  onPress={() => {}}
  variant="primary" // primary | secondary | outline | text
  size="medium" // small | medium | large
  loading={false}
  disabled={false}
  fullWidth={false}
  icon={<Icon />}
/>
```

### Input

```tsx
import { Input } from './components/ui';

<Input
  value={value}
  onChangeText={setValue}
  label="Email"
  placeholder="Enter email"
  error={error}
  keyboardType="email-address"
  leftIcon={<Icon />}
  rightIcon={<Icon />}
  onRightIconPress={() => {}}
/>
```

### Card

```tsx
import { Card } from './components/ui';

<Card
  onPress={() => {}}
  elevation="md" // sm | md | lg
>
  <Text>Card content</Text>
</Card>
```

### Avatar

```tsx
import { Avatar } from './components/ui';

<Avatar
  imageUrl="https://..."
  name="John Doe"
  size="medium" // small | medium | large
  onPress={() => {}}
/>
```

### Badge

```tsx
import { Badge } from './components/ui';

<Badge
  count={5}
  variant="error" // primary | error | success | warning
  size="medium" // small | medium
  maxCount={99}
/>
```

### Chip

```tsx
import { Chip } from './components/ui';

<Chip
  label="Tag"
  onPress={() => {}}
  onDelete={() => {}}
  variant="filled" // filled | outlined
  color="primary" // primary | secondary | success | error | warning
  icon={<Icon />}
/>
```

### Divider

```tsx
import { Divider } from './components/ui';

<Divider
  orientation="horizontal" // horizontal | vertical
  thickness={1}
  color="#ccc"
/>
```

### LoadingSpinner

```tsx
import { LoadingSpinner } from './components/ui';

<LoadingSpinner
  size="large" // small | large
  fullScreen={false}
  message="Loading..."
/>
```

## Feedback Components

### Toast

Toast notifications are managed globally through the UI store:

```tsx
import { useUIStore } from '../../stores/uiStore';

function MyComponent() {
  const showToast = useUIStore((state) => state.showToast);
  
  const handleSuccess = () => {
    showToast('Operation successful!', 'success', 3000);
  };
  
  return <Button title="Save" onPress={handleSuccess} />;
}

// Add Toast component to your root layout
import { Toast } from './components/ui';

<Toast />
```

### Modal

```tsx
import { Modal } from './components/ui';

<Modal
  visible={isVisible}
  onClose={() => setIsVisible(false)}
  title="Modal Title"
  showCloseButton={true}
  animationType="fade" // fade | slide | none
>
  <Text>Modal content</Text>
</Modal>
```

### Alert

```tsx
import { Alert } from './components/ui';

<Alert
  visible={isVisible}
  title="Confirm Action"
  message="Are you sure you want to proceed?"
  onConfirm={() => {}}
  onCancel={() => {}}
  confirmText="Yes"
  cancelText="No"
  variant="warning" // info | success | warning | error
/>
```

### EmptyState

```tsx
import { EmptyState } from './components/ui';

<EmptyState
  icon={<Icon />}
  title="No Items"
  message="You don't have any items yet."
  actionLabel="Add Item"
  onAction={() => {}}
/>
```

### Skeleton

```tsx
import { Skeleton, SkeletonGroup } from './components/ui';

// Single skeleton
<Skeleton width="100%" height={20} />

// Multiple skeletons
<SkeletonGroup count={3} spacing={8}>
  <Skeleton width="100%" height={20} />
  <Skeleton width="80%" height={20} />
  <Skeleton width="60%" height={20} />
</SkeletonGroup>
```

## Error Boundary

Wrap your app or specific sections with ErrorBoundary to catch and handle errors gracefully:

```tsx
import { ErrorBoundary } from './components/ui';

<ErrorBoundary
  fallback={<CustomErrorScreen />}
  onError={(error, errorInfo) => {
    // Log to error tracking service
    console.error(error, errorInfo);
  }}
>
  <YourApp />
</ErrorBoundary>
```

## Accessibility Utilities

```tsx
import {
  announceForAccessibility,
  isScreenReaderEnabled,
  getAccessibilityProps,
  validateTouchTargetSize,
  getAccessibleHitSlop,
  formatListItemLabel,
  MIN_TOUCH_TARGET_SIZE,
} from '../../utils/accessibility';

// Announce to screen reader
announceForAccessibility('Item added to cart');

// Check screen reader status
const isEnabled = await isScreenReaderEnabled();

// Get accessibility props
const a11yProps = getAccessibilityProps('Submit button', 'Double tap to submit', 'button');

// Validate touch target size
const isValid = validateTouchTargetSize(40, 40); // false (needs 44x44)

// Get hit slop for small targets
const hitSlop = getAccessibleHitSlop(32, 32);

// Format list item label
const label = formatListItemLabel('Item name', 1, 10); // "Item name, 1 of 10"
```

## Best Practices

### Accessibility

1. Always provide `accessibilityLabel` for interactive elements
2. Use `accessibilityHint` to describe what happens when interacting
3. Ensure touch targets are at least 44x44 points
4. Use `announceForAccessibility` for important state changes
5. Test with VoiceOver (iOS) and TalkBack (Android)

### Theming

1. Always use theme colors instead of hardcoded values
2. Use theme spacing for consistent padding/margins
3. Use theme typography for consistent text styles
4. Test both light and dark themes

### Performance

1. Use `React.memo` for components that don't need frequent re-renders
2. Avoid inline styles when possible
3. Use `FlatList` for long lists instead of `ScrollView`
4. Optimize images with proper sizing and caching

### Responsive Design

1. Use responsive scaling utilities for sizes
2. Test on different screen sizes (small phones, tablets)
3. Use `getResponsiveValue` for device-specific values
4. Consider landscape orientation

## Component Checklist

When creating new components:

- [ ] Uses theme system for colors, spacing, typography
- [ ] Includes proper TypeScript types
- [ ] Has accessibility labels and hints
- [ ] Meets minimum touch target size (44x44)
- [ ] Works in both light and dark themes
- [ ] Responsive on different screen sizes
- [ ] Includes loading and error states
- [ ] Has proper documentation
- [ ] Follows naming conventions
- [ ] Exports from index.ts
