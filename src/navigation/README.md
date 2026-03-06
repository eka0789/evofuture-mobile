# Navigation Structure

This directory contains the complete navigation setup for the Evolution Future mobile app.

## Structure

```
navigation/
├── RootNavigator.tsx          # Main navigator (Auth/App switch)
├── AuthNavigator.tsx          # Authentication flow
├── AppNavigator.tsx           # Bottom tab navigator
├── HomeNavigator.tsx          # Home tab stack
├── TeamsNavigator.tsx         # Teams tab stack
├── OrganizationsNavigator.tsx # Organizations tab stack
├── NotificationsNavigator.tsx # Notifications tab stack
├── ProfileNavigator.tsx       # Profile tab stack
├── types.ts                   # TypeScript navigation types
├── linking.ts                 # Deep linking configuration
└── index.ts                   # Exports
```

## Navigation Hierarchy

```
RootNavigator
├── Auth (when not authenticated)
│   ├── Welcome
│   ├── SignIn
│   ├── SignUp
│   └── OAuthCallback
│
└── App (when authenticated)
    ├── HomeTab
    │   ├── Dashboard
    │   ├── Analytics
    │   └── AIAssistant
    │
    ├── TeamsTab
    │   ├── TeamsList
    │   ├── TeamDetail
    │   └── TeamSettings
    │
    ├── OrganizationsTab
    │   ├── OrganizationsList
    │   ├── OrganizationDetail
    │   └── OrganizationSettings
    │
    ├── NotificationsTab
    │   ├── NotificationsList
    │   └── NotificationDetail
    │
    └── ProfileTab
        ├── Profile
        ├── Settings
        └── Billing
```

## Deep Linking

The app supports deep linking with the following patterns:

- `evolutionfuture://` - Custom scheme
- `https://app.evolutionfuture.com/*` - Universal links (iOS) / App Links (Android)

### Supported Deep Link Patterns

- `/team/invite/:token` - Team invitation
- `/organization/:orgId/invite` - Organization invitation
- `/notifications/:notificationId` - Notification detail
- `/teams/:teamId` - Team detail
- `/organizations/:orgId` - Organization detail
- `/profile` - User profile
- `/dashboard` - Dashboard (default)

### Authentication Handling

Deep links that require authentication are stored and processed after the user logs in. See `utils/deepLink.ts` for implementation details.

## Usage

```typescript
import { RootNavigator } from './src/navigation';

// In App.tsx
export default function App() {
  return (
    <SafeAreaProvider>
      <RootNavigator />
    </SafeAreaProvider>
  );
}
```

## Type Safety

All navigation is fully typed using TypeScript. Use the provided screen props types:

```typescript
import { HomeStackScreenProps } from '../navigation/types';

type Props = HomeStackScreenProps<'Dashboard'>;

const DashboardScreen: React.FC<Props> = ({ navigation, route }) => {
  // navigation and route are fully typed
};
```

## Features

- ✅ Type-safe navigation with TypeScript
- ✅ Deep linking support (custom scheme + universal links)
- ✅ Authentication-aware routing
- ✅ Pending deep link handling after login
- ✅ Bottom tab navigation with badges
- ✅ Nested stack navigators
- ✅ Screen transitions and animations
- ✅ Integration with Zustand stores

## Next Steps

The navigation structure is complete with placeholder screens. Future tasks will:
1. Implement actual screen content
2. Add screen-specific logic and data fetching
3. Enhance transitions and animations
4. Add gesture handling
5. Implement screen-specific headers
