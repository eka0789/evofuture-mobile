# Zustand Stores

This directory contains all Zustand stores for global state management in the mobile app.

## Store Overview

- **authStore**: User authentication, tokens, and session management
- **userStore**: User profile, preferences, settings, and activity history
- **teamStore**: Teams list, members, and team operations
- **organizationStore**: Organizations list, members, branding, and multi-tenancy

## Authentication Store (`authStore.ts`)

The authentication store manages user authentication state, tokens, session timeout, and provides actions for login, logout, and token refresh.

### Features

- **User Authentication**: Login with email/password
- **Token Management**: Secure storage of access and refresh tokens
- **Session Timeout**: Automatic logout after 30 minutes of inactivity
- **Token Refresh**: Automatic token refresh when expired
- **Session Restoration**: Restore authenticated session on app startup

### State

```typescript
{
  user: User | null;                    // Current authenticated user
  tokens: AuthTokens | null;            // Access and refresh tokens
  isAuthenticated: boolean;             // Authentication status
  isLoading: boolean;                   // Loading state for async operations
  lastActivityAt: number | null;        // Timestamp of last user activity
  sessionTimeoutId: NodeJS.Timeout | null; // Session timeout timer ID
}
```

### Actions

#### `login(email: string, password: string): Promise<void>`

Authenticates a user with email and password.

```typescript
import { useAuthStore } from '../stores';

const { login } = useAuthStore();

try {
  await login('user@example.com', 'password123');
  // User is now authenticated
} catch (error) {
  // Handle login error
  console.error('Login failed:', error);
}
```

#### `logout(): Promise<void>`

Logs out the current user and clears all authentication data.

```typescript
const { logout } = useAuthStore();

await logout();
// User is now logged out
```

#### `refreshToken(): Promise<void>`

Refreshes the access token using the refresh token.

```typescript
const { refreshToken } = useAuthStore();

try {
  await refreshToken();
  // Token refreshed successfully
} catch (error) {
  // Token refresh failed, user will be logged out
  console.error('Token refresh failed:', error);
}
```

#### `updateLastActivity(): void`

Updates the last activity timestamp. Call this on user interactions to track session activity.

```typescript
const { updateLastActivity } = useAuthStore();

// Call on user interactions
updateLastActivity();
```

#### `checkSession(): void`

Checks if the session is still valid. Logs out the user if the session has expired.

```typescript
const { checkSession } = useAuthStore();

// Check session validity
checkSession();
```

#### `restoreSession(): Promise<void>`

Restores the authenticated session from secure storage. Call this on app startup.

```typescript
import { useEffect } from 'react';
import { useAuthStore } from '../stores';

function App() {
  const { restoreSession } = useAuthStore();

  useEffect(() => {
    restoreSession();
  }, []);

  // ...
}
```

### Usage in Components

#### Accessing State

```typescript
import { useAuthStore } from '../stores';

function ProfileScreen() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated) {
    return <Text>Please log in</Text>;
  }

  return <Text>Welcome, {user?.name}!</Text>;
}
```

#### Using Actions

```typescript
import { useAuthStore } from '../stores';

function LoginScreen() {
  const { login, isLoading } = useAuthStore();

  const handleLogin = async () => {
    try {
      await login(email, password);
      // Navigate to home screen
    } catch (error) {
      // Show error message
    }
  };

  return (
    <Button onPress={handleLogin} disabled={isLoading}>
      {isLoading ? 'Logging in...' : 'Login'}
    </Button>
  );
}
```

### Session Timeout

The auth store automatically tracks user activity and logs out the user after 30 minutes of inactivity (configurable via `SESSION_TIMEOUT` in `constants/config.ts`).

To track user activity, call `updateLastActivity()` on user interactions:

```typescript
import { useAuthStore } from '../stores';

function SomeScreen() {
  const { updateLastActivity } = useAuthStore();

  const handlePress = () => {
    updateLastActivity(); // Track activity
    // Handle button press
  };

  return <Button onPress={handlePress}>Do Something</Button>;
}
```

### Security

- Tokens are stored securely using Expo SecureStore
- Session timeout prevents unauthorized access after inactivity
- Automatic token refresh maintains user sessions
- Failed token refresh triggers automatic logout

### Integration with API Client

The auth store integrates with the API client's token refresh interceptor. When an API request receives a 401 response, the API client automatically attempts to refresh the token using the auth store's `refreshToken()` method.

## User Store (`userStore.ts`)

The user store manages user profile data, preferences, settings, and activity history.

### Features

- **Profile Management**: Fetch and update user profile
- **Preferences**: Manage user settings (theme, notifications, biometric auth)
- **Activity History**: View user activity log
- **Password Management**: Change user password

### State

```typescript
{
  profile: User | null;           // User profile data
  preferences: UserPreferences | null; // User preferences and settings
  activities: Activity[];         // User activity history
  isLoading: boolean;            // Loading state
  error: string | null;          // Error message
}
```

### Actions

#### `fetchProfile(): Promise<void>`

Fetches the current user's profile from the API.

```typescript
const { fetchProfile } = useUserStore();
await fetchProfile();
```

#### `updateProfile(data: Partial<User>): Promise<void>`

Updates the user's profile.

```typescript
const { updateProfile } = useUserStore();
await updateProfile({ name: 'New Name', bio: 'Updated bio' });
```

#### `fetchPreferences(): Promise<void>`

Fetches user preferences and settings.

```typescript
const { fetchPreferences } = useUserStore();
await fetchPreferences();
```

#### `updatePreferences(settings: Partial<UserPreferences>): Promise<void>`

Updates user preferences.

```typescript
const { updatePreferences } = useUserStore();
await updatePreferences({ 
  theme: 'dark',
  notifications: { push: true, email: false }
});
```

#### `fetchActivities(page?: number, limit?: number): Promise<void>`

Fetches user activity history with pagination.

```typescript
const { fetchActivities } = useUserStore();
await fetchActivities(1, 20);
```

#### `changePassword(currentPassword: string, newPassword: string): Promise<void>`

Changes the user's password.

```typescript
const { changePassword } = useUserStore();
await changePassword('oldPassword', 'newPassword');
```

### Usage Example

```typescript
import { useUserStore } from '../stores';

function ProfileScreen() {
  const { profile, isLoading, fetchProfile, updateProfile } = useUserStore();

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSave = async () => {
    try {
      await updateProfile({ name: newName });
      // Show success message
    } catch (error) {
      // Show error message
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <View>
      <Text>{profile?.name}</Text>
      <Button onPress={handleSave}>Save</Button>
    </View>
  );
}
```

## Team Store (`teamStore.ts`)

The team store manages teams list, selected team, team members, and team operations.

### Features

- **Team Management**: CRUD operations for teams
- **Member Management**: Invite, update roles, remove members
- **Team Selection**: Track currently selected team
- **Real-time Updates**: Support for WebSocket updates

### State

```typescript
{
  teams: Team[];                           // List of all teams
  selectedTeam: Team | null;               // Currently selected team
  teamMembers: Record<string, TeamMember[]>; // Team members by team ID
  isLoading: boolean;                      // Loading state
  error: string | null;                    // Error message
}
```

### Actions

#### `fetchTeams(): Promise<void>`

Fetches all teams for the current user.

```typescript
const { fetchTeams } = useTeamStore();
await fetchTeams();
```

#### `fetchTeam(teamId: string): Promise<void>`

Fetches a specific team and its members.

```typescript
const { fetchTeam } = useTeamStore();
await fetchTeam('team-id');
```

#### `createTeam(data: CreateTeamData): Promise<Team>`

Creates a new team.

```typescript
const { createTeam } = useTeamStore();
const newTeam = await createTeam({
  name: 'My Team',
  description: 'Team description',
  organizationId: 'org-id'
});
```

#### `updateTeam(teamId: string, data: Partial<Team>): Promise<void>`

Updates team details.

```typescript
const { updateTeam } = useTeamStore();
await updateTeam('team-id', { name: 'Updated Name' });
```

#### `deleteTeam(teamId: string): Promise<void>`

Deletes a team.

```typescript
const { deleteTeam } = useTeamStore();
await deleteTeam('team-id');
```

#### `inviteMember(teamId: string, email: string, role: TeamRole): Promise<TeamInvitation>`

Invites a member to the team.

```typescript
const { inviteMember } = useTeamStore();
await inviteMember('team-id', 'user@example.com', 'member');
```

#### `updateMemberRole(teamId: string, memberId: string, role: TeamRole): Promise<void>`

Updates a team member's role.

```typescript
const { updateMemberRole } = useTeamStore();
await updateMemberRole('team-id', 'member-id', 'admin');
```

#### `removeMember(teamId: string, memberId: string): Promise<void>`

Removes a member from the team.

```typescript
const { removeMember } = useTeamStore();
await removeMember('team-id', 'member-id');
```

### Usage Example

```typescript
import { useTeamStore } from '../stores';

function TeamListScreen() {
  const { teams, isLoading, fetchTeams } = useTeamStore();

  useEffect(() => {
    fetchTeams();
  }, []);

  if (isLoading) return <LoadingSpinner />;

  return (
    <FlatList
      data={teams}
      renderItem={({ item }) => <TeamCard team={item} />}
    />
  );
}
```

## Organization Store (`organizationStore.ts`)

The organization store manages organizations list, current organization, members, branding, and multi-tenancy.

### Features

- **Organization Management**: CRUD operations for organizations
- **Member Management**: Invite, update roles, remove members
- **Organization Switching**: Switch between multiple organizations
- **White-Label Branding**: Manage custom branding per organization
- **Multi-Tenancy**: Support for multiple organizations

### State

```typescript
{
  organizations: Organization[];                    // List of all organizations
  currentOrganization: Organization | null;         // Currently active organization
  organizationMembers: Record<string, OrganizationMember[]>; // Members by org ID
  branding: Record<string, OrganizationBranding>;   // Branding by org ID
  isLoading: boolean;                               // Loading state
  error: string | null;                             // Error message
}
```

### Actions

#### `fetchOrganizations(): Promise<void>`

Fetches all organizations for the current user.

```typescript
const { fetchOrganizations } = useOrganizationStore();
await fetchOrganizations();
```

#### `fetchOrganization(orgId: string): Promise<void>`

Fetches a specific organization with members and branding.

```typescript
const { fetchOrganization } = useOrganizationStore();
await fetchOrganization('org-id');
```

#### `createOrganization(data: CreateOrganizationData): Promise<Organization>`

Creates a new organization.

```typescript
const { createOrganization } = useOrganizationStore();
const newOrg = await createOrganization({
  name: 'My Organization',
  slug: 'my-org',
  description: 'Organization description'
});
```

#### `switchOrganization(orgId: string): Promise<void>`

Switches to a different organization.

```typescript
const { switchOrganization } = useOrganizationStore();
await switchOrganization('org-id');
```

#### `fetchBranding(orgId: string): Promise<void>`

Fetches organization branding configuration.

```typescript
const { fetchBranding } = useOrganizationStore();
await fetchBranding('org-id');
```

#### `updateBranding(orgId: string, branding: Partial<OrganizationBranding>): Promise<void>`

Updates organization branding.

```typescript
const { updateBranding } = useOrganizationStore();
await updateBranding('org-id', {
  primaryColor: '#FF5733',
  logoUrl: 'https://example.com/logo.png'
});
```

### Usage Example

```typescript
import { useOrganizationStore } from '../stores';

function OrganizationSwitcher() {
  const { organizations, currentOrganization, switchOrganization } = useOrganizationStore();

  const handleSwitch = async (orgId: string) => {
    try {
      await switchOrganization(orgId);
      // Show success message
    } catch (error) {
      // Show error message
    }
  };

  return (
    <View>
      {organizations.map((org) => (
        <TouchableOpacity
          key={org.id}
          onPress={() => handleSwitch(org.id)}
          style={org.id === currentOrganization?.id ? styles.active : styles.inactive}
        >
          <Text>{org.name}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
```

## Best Practices

### 1. Error Handling

Always handle errors when calling store actions:

```typescript
try {
  await fetchProfile();
} catch (error) {
  console.error('Failed to fetch profile:', error);
  // Show error message to user
}
```

### 2. Loading States

Use loading states to show feedback to users:

```typescript
const { isLoading, fetchTeams } = useTeamStore();

if (isLoading) {
  return <LoadingSpinner />;
}
```

### 3. Cleanup on Logout

Call `reset()` on all stores when logging out:

```typescript
const { logout } = useAuthStore();
const { reset: resetUser } = useUserStore();
const { reset: resetTeam } = useTeamStore();
const { reset: resetOrg } = useOrganizationStore();

const handleLogout = async () => {
  await logout();
  resetUser();
  resetTeam();
  resetOrg();
};
```

### 4. Selective State Access

Use selective state access to avoid unnecessary re-renders:

```typescript
// Good - only re-renders when profile changes
const profile = useUserStore((state) => state.profile);

// Bad - re-renders on any state change
const { profile } = useUserStore();
```

### 5. Real-time Updates

Integrate with WebSocket events for real-time updates:

```typescript
// In WebSocket event handler
socketClient.on('team:member:added', (data) => {
  useTeamStore.getState().addMember(data.teamId, data.member);
});
```



## Notification Store (`notificationStore.ts`)

The notification store manages notifications list, unread count, and notification operations.

### Features

- **Notification Management**: Fetch, mark as read, delete notifications
- **Unread Count**: Track unread notification count
- **Pagination**: Support for paginated notification loading
- **Real-time Updates**: Add new notifications from push/WebSocket

### State

```typescript
{
  notifications: Notification[];  // List of notifications
  unreadCount: number;           // Number of unread notifications
  isLoading: boolean;            // Loading state
  error: string | null;          // Error message
  hasMore: boolean;              // More notifications available
  currentPage: number;           // Current page number
}
```

### Actions

#### `fetchNotifications(page?: number, limit?: number): Promise<void>`

Fetches notifications with pagination.

```typescript
const { fetchNotifications } = useNotificationStore();
await fetchNotifications(1, 20);
```

#### `fetchUnreadCount(): Promise<void>`

Fetches the unread notification count.

```typescript
const { fetchUnreadCount } = useNotificationStore();
await fetchUnreadCount();
```

#### `markAsRead(notificationId: string): Promise<void>`

Marks a notification as read.

```typescript
const { markAsRead } = useNotificationStore();
await markAsRead('notification-id');
```

#### `markAllAsRead(): Promise<void>`

Marks all notifications as read.

```typescript
const { markAllAsRead } = useNotificationStore();
await markAllAsRead();
```

#### `deleteNotification(notificationId: string): Promise<void>`

Deletes a notification.

```typescript
const { deleteNotification } = useNotificationStore();
await deleteNotification('notification-id');
```

#### `addNotification(notification: Notification): void`

Adds a new notification (used by push/WebSocket handlers).

```typescript
const { addNotification } = useNotificationStore();
addNotification(newNotification);
```

### Usage Example

```typescript
import { useNotificationStore } from '../stores';

function NotificationScreen() {
  const { notifications, unreadCount, isLoading, fetchNotifications } = useNotificationStore();

  useEffect(() => {
    fetchNotifications();
  }, []);

  return (
    <View>
      <Text>Unread: {unreadCount}</Text>
      <FlatList
        data={notifications}
        renderItem={({ item }) => <NotificationItem notification={item} />}
      />
    </View>
  );
}
```

## Sync Store (`syncStore.ts`)

The sync store manages offline queue state, sync status, and network state monitoring.

### Features

- **Network Monitoring**: Track online/offline status
- **Sync Queue**: Manage offline action queue
- **Auto Sync**: Automatically sync when coming back online
- **Failed Items**: Track and retry failed sync items
- **Sync Status**: Monitor sync progress and queue length

### State

```typescript
{
  isOnline: boolean;          // Network connectivity status
  isSyncing: boolean;         // Currently syncing
  lastSyncAt: Date | null;    // Last successful sync timestamp
  queueLength: number;        // Number of items in queue
  failedItems: number;        // Number of failed items
  error: string | null;       // Error message
}
```

### Actions

#### `initialize(): Promise<void>`

Initializes sync queue and network monitoring.

```typescript
const { initialize } = useSyncStore();
await initialize();
```

#### `setOnlineStatus(isOnline: boolean): void`

Sets the online status.

```typescript
const { setOnlineStatus } = useSyncStore();
setOnlineStatus(true);
```

#### `triggerSync(): Promise<void>`

Manually triggers synchronization.

```typescript
const { triggerSync } = useSyncStore();
await triggerSync();
```

#### `updateStatus(): void`

Updates sync status from queue.

```typescript
const { updateStatus } = useSyncStore();
updateStatus();
```

#### `retryFailedItem(itemId: string): Promise<void>`

Retries a specific failed item.

```typescript
const { retryFailedItem } = useSyncStore();
await retryFailedItem('item-id');
```

#### `retryAllFailed(): Promise<void>`

Retries all failed items.

```typescript
const { retryAllFailed } = useSyncStore();
await retryAllFailed();
```

### Usage Example

```typescript
import { useNotificationStore } from '../stores';
import { useSyncMonitoring } from '../stores';

function App() {
  // Initialize sync monitoring
  useSyncMonitoring();

  const { isOnline, isSyncing, queueLength } = useSyncStore();

  return (
    <View>
      {!isOnline && <Text>Offline Mode</Text>}
      {isSyncing && <Text>Syncing... ({queueLength} items)</Text>}
    </View>
  );
}
```

### Hook: `useSyncMonitoring()`

Call this hook in your root component to initialize network monitoring:

```typescript
import { useSyncMonitoring } from '../stores';

function App() {
  useSyncMonitoring();
  // ...
}
```

## UI Store (`uiStore.ts`)

The UI store manages theme state, navigation state, modals, and toasts.

### Features

- **Theme Management**: Light, dark, and auto themes
- **Modal Management**: Show/hide modal dialogs
- **Toast Notifications**: Show temporary toast messages
- **Navigation State**: Track current and previous routes
- **Global Loading**: Show/hide global loading overlay

### State

```typescript
{
  themeMode: ThemeMode;              // 'light' | 'dark' | 'auto'
  effectiveTheme: 'light' | 'dark';  // Actual theme being used
  navigation: NavigationState;       // Current navigation state
  modal: ModalState;                 // Modal dialog state
  toast: ToastState;                 // Toast notification state
  isGlobalLoading: boolean;          // Global loading overlay
  loadingMessage?: string;           // Loading message
}
```

### Actions

#### `setThemeMode(mode: ThemeMode): Promise<void>`

Sets the theme mode and persists it.

```typescript
const { setThemeMode } = useUIStore();
await setThemeMode('dark');
```

#### `updateEffectiveTheme(): void`

Updates the effective theme based on mode and system preference.

```typescript
const { updateEffectiveTheme } = useUIStore();
updateEffectiveTheme();
```

#### `showModal(modal: Omit<ModalState, 'isVisible'>): void`

Shows a modal dialog.

```typescript
const { showModal } = useUIStore();
showModal({
  title: 'Confirm',
  message: 'Are you sure?',
  onConfirm: () => console.log('Confirmed'),
  onCancel: () => console.log('Cancelled'),
});
```

#### `hideModal(): void`

Hides the modal dialog.

```typescript
const { hideModal } = useUIStore();
hideModal();
```

#### `showToast(message: string, type?: 'success' | 'error' | 'info' | 'warning', duration?: number): void`

Shows a toast notification.

```typescript
const { showToast } = useUIStore();
showToast('Profile updated successfully', 'success', 3000);
```

#### `hideToast(): void`

Hides the toast notification.

```typescript
const { hideToast } = useUIStore();
hideToast();
```

#### `showGlobalLoading(message?: string): void`

Shows global loading overlay.

```typescript
const { showGlobalLoading } = useUIStore();
showGlobalLoading('Loading...');
```

#### `hideGlobalLoading(): void`

Hides global loading overlay.

```typescript
const { hideGlobalLoading } = useUIStore();
hideGlobalLoading();
```

### Usage Example

```typescript
import { useUIStore } from '../stores';

function SettingsScreen() {
  const { themeMode, setThemeMode, showToast } = useUIStore();

  const handleThemeChange = async (mode: ThemeMode) => {
    await setThemeMode(mode);
    showToast('Theme updated', 'success');
  };

  return (
    <View>
      <Button onPress={() => handleThemeChange('light')}>Light</Button>
      <Button onPress={() => handleThemeChange('dark')}>Dark</Button>
      <Button onPress={() => handleThemeChange('auto')}>Auto</Button>
    </View>
  );
}
```

## Cache Store (`cacheStore.ts`)

The cache store manages cached data with TTL, cache invalidation, and automatic cleanup.

### Features

- **TTL Support**: Cache data with time-to-live
- **Cache Invalidation**: Invalidate cache by pattern
- **Automatic Cleanup**: Clean up expired and low-priority entries
- **Memory Management**: Cleanup on memory warnings
- **Cache Statistics**: Track cache usage and hit rate

### State

```typescript
{
  cacheMetadata: Record<string, CacheMetadata>; // Cache entry metadata
  isClearing: boolean;                          // Currently clearing cache
  error: string | null;                         // Error message
}
```

### Actions

#### `set<T>(key: string, data: T, ttl?: number): Promise<void>`

Stores data in cache with TTL.

```typescript
const { set } = useCacheStore();
await set('user-profile', userData, CACHE_TTL.LONG);
```

#### `get<T>(key: string): Promise<T | null>`

Retrieves data from cache.

```typescript
const { get } = useCacheStore();
const userData = await get<User>('user-profile');
```

#### `remove(key: string): Promise<void>`

Removes a cache entry.

```typescript
const { remove } = useCacheStore();
await remove('user-profile');
```

#### `has(key: string): Promise<boolean>`

Checks if cache entry exists and is valid.

```typescript
const { has } = useCacheStore();
const exists = await has('user-profile');
```

#### `invalidate(pattern: string): Promise<void>`

Invalidates cache entries matching a pattern.

```typescript
const { invalidate } = useCacheStore();
await invalidate('team-'); // Invalidates all team-* entries
```

#### `clear(): Promise<void>`

Clears all cache entries.

```typescript
const { clear } = useCacheStore();
await clear();
```

#### `cleanup(): Promise<void>`

Cleans up expired and low-priority entries.

```typescript
const { cleanup } = useCacheStore();
await cleanup();
```

#### `getStats(): CacheStats`

Gets cache statistics.

```typescript
const { getStats } = useCacheStore();
const stats = getStats();
console.log(`Total entries: ${stats.totalEntries}`);
console.log(`Total size: ${stats.totalSize} bytes`);
console.log(`Hit rate: ${stats.hitRate}`);
```

### Cache TTL Constants

```typescript
import { CACHE_TTL } from '../stores';

CACHE_TTL.SHORT      // 5 minutes
CACHE_TTL.MEDIUM     // 30 minutes
CACHE_TTL.LONG       // 1 hour
CACHE_TTL.VERY_LONG  // 24 hours
```

### Usage Example

```typescript
import { useCacheStore, CACHE_TTL } from '../stores';

function ProfileScreen() {
  const { get, set } = useCacheStore();

  const fetchProfile = async () => {
    // Try to get from cache first
    const cached = await get<User>('user-profile');
    if (cached) {
      return cached;
    }

    // Fetch from API
    const profile = await userApi.getProfile();

    // Cache for 1 hour
    await set('user-profile', profile, CACHE_TTL.LONG);

    return profile;
  };

  // ...
}
```

### Hook: `useCacheMonitoring()`

Call this hook in your root component to initialize cache cleanup monitoring:

```typescript
import { useCacheMonitoring } from '../stores';

function App() {
  useCacheMonitoring();
  // ...
}
```

## Store Integration

### Initialization

Initialize all stores in your root component:

```typescript
import { useEffect } from 'react';
import { 
  useAuthStore, 
  useSyncMonitoring, 
  useCacheMonitoring,
  useUIStore 
} from './stores';

function App() {
  const { restoreSession } = useAuthStore();
  const { initialize: initializeUI } = useUIStore();

  // Initialize sync and cache monitoring
  useSyncMonitoring();
  useCacheMonitoring();

  useEffect(() => {
    // Restore auth session
    restoreSession();

    // Initialize UI store
    initializeUI();
  }, []);

  return <AppNavigator />;
}
```

### Cleanup on Logout

Reset all stores when logging out:

```typescript
import { 
  useAuthStore, 
  useUserStore, 
  useTeamStore, 
  useOrganizationStore,
  useNotificationStore,
  useSyncStore,
  useUIStore,
  useCacheStore
} from './stores';

function useLogout() {
  const { logout } = useAuthStore();
  const { reset: resetUser } = useUserStore();
  const { reset: resetTeam } = useTeamStore();
  const { reset: resetOrg } = useOrganizationStore();
  const { reset: resetNotifications } = useNotificationStore();
  const { reset: resetSync } = useSyncStore();
  const { reset: resetUI } = useUIStore();
  const { reset: resetCache } = useCacheStore();

  return async () => {
    await logout();
    resetUser();
    resetTeam();
    resetOrg();
    resetNotifications();
    resetSync();
    resetUI();
    resetCache();
  };
}
```

### WebSocket Integration

Integrate stores with WebSocket events:

```typescript
import { 
  useTeamStore, 
  useOrganizationStore, 
  useNotificationStore 
} from './stores';

// In WebSocket event handlers
socketClient.on('team:update', (data) => {
  useTeamStore.getState().updateTeam(data.teamId, data.changes);
});

socketClient.on('notification:new', (notification) => {
  useNotificationStore.getState().addNotification(notification);
});

socketClient.on('organization:update', (data) => {
  useOrganizationStore.getState().updateOrganization(data.orgId, data.changes);
});
```

## Performance Tips

### 1. Selective State Access

Use selective state access to minimize re-renders:

```typescript
// Good - only re-renders when isOnline changes
const isOnline = useSyncStore((state) => state.isOnline);

// Bad - re-renders on any state change
const { isOnline } = useSyncStore();
```

### 2. Memoization

Use React.memo for components that consume store state:

```typescript
import React from 'react';
import { useNotificationStore } from '../stores';

const NotificationBadge = React.memo(() => {
  const unreadCount = useNotificationStore((state) => state.unreadCount);
  return <Badge count={unreadCount} />;
});
```

### 3. Batch Updates

Batch multiple store updates when possible:

```typescript
// Instead of multiple separate updates
await fetchTeams();
await fetchOrganizations();
await fetchNotifications();

// Use Promise.all
await Promise.all([
  fetchTeams(),
  fetchOrganizations(),
  fetchNotifications(),
]);
```

### 4. Cache Wisely

Use appropriate TTL values for different data types:

```typescript
// Frequently changing data - short TTL
await set('dashboard-stats', stats, CACHE_TTL.SHORT);

// Rarely changing data - long TTL
await set('user-profile', profile, CACHE_TTL.LONG);

// Static data - very long TTL
await set('app-config', config, CACHE_TTL.VERY_LONG);
```
