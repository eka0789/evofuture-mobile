# API Services

This directory contains the API client and related services for communicating with the backend.

## Overview

The API client is built on Axios and provides:
- **Authentication**: Automatic token injection in request headers
- **Token Refresh**: Automatic token refresh on 401 responses
- **Retry Logic**: Exponential backoff for failed requests (max 3 attempts)
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Type Safety**: Full TypeScript support with generic types

## Architecture

```
services/api/
├── client.ts           # Main API client with interceptors
├── auth.ts             # Authentication API service
├── user.ts             # User profile and settings API service
├── team.ts             # Team management API service
├── organization.ts     # Organization management API service
├── notification.ts     # Notification API service
├── analytics.ts        # Analytics and reporting API service
├── ai.ts               # AI assistant API service
├── index.ts            # Public exports
└── README.md           # This file
```

## Usage

### API Service Modules

The API is organized into service modules for different domains:

#### Authentication Service

```typescript
import { authApi } from '@/services/api';

// Sign in with email and password
const session = await authApi.signIn('user@example.com', 'password123');

// Sign up a new user
const newSession = await authApi.signUp('user@example.com', 'password123', 'John Doe');

// Google OAuth authentication
const googleSession = await authApi.googleAuth(googleIdToken);

// Sign out
await authApi.signOut();
```

#### User Service

```typescript
import { userApi } from '@/services/api';

// Get user profile
const profile = await userApi.getProfile();

// Update profile
const updated = await userApi.updateProfile({ name: 'New Name', bio: 'My bio' });

// Change password
await userApi.changePassword('currentPassword', 'newPassword');

// Get user settings
const settings = await userApi.getSettings();

// Update settings
await userApi.updateSettings({ theme: 'dark', notifications: { push: true } });

// Get activity history
const activities = await userApi.getActivities(1, 20);
```

#### Team Service

```typescript
import { teamApi } from '@/services/api';

// Get all teams
const teams = await teamApi.getTeams();

// Get specific team
const team = await teamApi.getTeam('team-123');

// Create team
const newTeam = await teamApi.createTeam({
  name: 'Engineering',
  description: 'Engineering team',
  organizationId: 'org-123'
});

// Update team
await teamApi.updateTeam('team-123', { name: 'Updated Name' });

// Get team members
const members = await teamApi.getMembers('team-123');

// Invite member
await teamApi.inviteMember('team-123', 'user@example.com', 'member');

// Update member role
await teamApi.updateMemberRole('team-123', 'member-123', 'admin');

// Remove member
await teamApi.removeMember('team-123', 'member-123');

// Accept invitation
const joinedTeam = await teamApi.acceptInvite('invitation-token');
```

#### Organization Service

```typescript
import { organizationApi } from '@/services/api';

// Get all organizations
const orgs = await organizationApi.getOrganizations();

// Get specific organization
const org = await organizationApi.getOrganization('org-123');

// Create organization
const newOrg = await organizationApi.createOrganization({
  name: 'Acme Corp',
  slug: 'acme-corp',
  description: 'Our company'
});

// Get organization members
const members = await organizationApi.getMembers('org-123');

// Invite member
await organizationApi.inviteMember('org-123', 'user@example.com', 'member');

// Get branding
const branding = await organizationApi.getBranding('org-123');

// Update branding
await organizationApi.updateBranding('org-123', {
  primaryColor: '#007AFF',
  logoUrl: 'https://example.com/logo.png'
});
```

#### Notification Service

```typescript
import { notificationApi } from '@/services/api';

// Get notifications with pagination
const notifications = await notificationApi.getNotifications(1, 20);

// Mark notification as read
await notificationApi.markAsRead('notification-123');

// Mark all as read
await notificationApi.markAllAsRead();

// Delete notification
await notificationApi.deleteNotification('notification-123');

// Register push token
await notificationApi.registerPushToken(
  'ExponentPushToken[xxx]',
  'ios',
  'device-123'
);

// Get unread count
const unreadCount = await notificationApi.getUnreadCount();
```

#### Analytics Service

```typescript
import { analyticsApi } from '@/services/api';

// Get dashboard analytics
const dashboard = await analyticsApi.getDashboard();

// Get advanced analytics for date range
const advanced = await analyticsApi.getAdvanced(
  new Date('2024-01-01'),
  new Date('2024-01-31')
);

// Export data
const exportUrl = await analyticsApi.exportData('csv');

// Get specific metric
const metric = await analyticsApi.getMetric(
  'user-growth',
  new Date('2024-01-01'),
  new Date('2024-01-31')
);
```

#### AI Service

```typescript
import { aiApi } from '@/services/api';

// Send chat message
const response = await aiApi.sendMessage(
  'What are my top priorities?',
  'conversation-123'
);

// Get recommendations
const recommendations = await aiApi.getRecommendations();

// Analyze data
const analysis = await aiApi.analyzeData({
  metrics: [100, 200, 150, 300],
  labels: ['Q1', 'Q2', 'Q3', 'Q4']
});

// Get conversation history
const conversation = await aiApi.getConversation('conversation-123');

// Get all conversations
const conversations = await aiApi.getConversations();

// Delete conversation
await aiApi.deleteConversation('conversation-123');
```

### Basic Usage (Direct API Client)

```typescript
import { apiClient } from '@/services/api';

// GET request
const user = await apiClient.get<User>('/api/user/profile');

// POST request
const result = await apiClient.post<AuthSession>('/api/auth/signin', {
  email: 'user@example.com',
  password: 'password123'
});

// PUT request
const updated = await apiClient.put<User>('/api/user/profile', {
  name: 'New Name'
});

// DELETE request
await apiClient.delete('/api/team/123');
```

### Error Handling

```typescript
import { apiClient } from '@/services/api';
import { handleApiError, getErrorMessage } from '@/utils/errorHandler';

try {
  const data = await apiClient.get<User>('/api/user/profile');
  // Handle success
} catch (error) {
  const appError = handleApiError(error);
  const message = getErrorMessage(appError);
  
  // Display error to user
  console.error(message);
}
```

## Features

### Request Interceptor

The request interceptor automatically:
- Retrieves the access token from secure storage
- Adds the `Authorization` header with the Bearer token
- Ensures all authenticated requests include credentials

### Response Interceptor

The response interceptor handles:
- **401 Unauthorized**: Automatically refreshes the access token and retries the request
- **Network Errors**: Retries with exponential backoff (1s, 2s, 4s)
- **5xx Server Errors**: Retries with exponential backoff
- **Token Refresh**: Prevents multiple simultaneous refresh requests

### Automatic Token Refresh

When a 401 response is received:
1. The interceptor retrieves the refresh token from secure storage
2. Sends a refresh request to `/api/auth/refresh`
3. Stores the new access and refresh tokens
4. Retries the original request with the new token
5. If refresh fails, clears tokens and triggers logout

### Retry Logic with Exponential Backoff

Failed requests are automatically retried with exponential backoff:
- **Max Retries**: 3 attempts
- **Initial Delay**: 1 second
- **Backoff**: Doubles each retry (1s → 2s → 4s)
- **Retry Conditions**: Network errors and 5xx server errors

### Error Handling

The client provides comprehensive error handling:
- Network errors (no connection)
- Authentication errors (401)
- Authorization errors (403)
- Validation errors (422)
- Server errors (5xx)
- Custom error codes from backend

## Configuration

The API client is configured via environment constants:

```typescript
// constants/config.ts
export const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';
export const API_TIMEOUT = 30000; // 30 seconds
```

## Security

### Token Storage

- Access tokens and refresh tokens are stored in **Expo SecureStore**
- SecureStore uses the device's secure keychain (iOS) or KeyStore (Android)
- Tokens are never stored in plain AsyncStorage

### HTTPS

- All production requests use HTTPS
- Certificate pinning should be implemented for production (future enhancement)

### Token Lifecycle

1. **Login**: Tokens stored in SecureStore
2. **Request**: Access token added to Authorization header
3. **Expiry**: Automatic refresh on 401 response
4. **Logout**: Tokens removed from SecureStore

## Testing

The API client should be tested for:
- Request interceptor adds auth token
- Response interceptor handles 401 and refreshes token
- Retry logic with exponential backoff
- Error handling for various scenarios
- Token refresh prevents multiple simultaneous requests

## Future Enhancements

- [ ] Certificate pinning for production
- [ ] Request/response logging in development
- [ ] Request cancellation support
- [ ] Upload progress tracking
- [ ] Download progress tracking
- [ ] Request deduplication
- [ ] Offline queue integration
- [ ] Request caching with cache-control headers

## Related Files

- `services/storage/secureStorage.ts` - Secure token storage
- `utils/errorHandler.ts` - Error handling utilities
- `types/index.ts` - Shared type definitions
- `constants/config.ts` - API configuration
