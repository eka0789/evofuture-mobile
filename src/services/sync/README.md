# Offline Sync Queue Service

The offline sync queue service manages actions performed while offline and synchronizes them when connectivity is restored.

## Features

- **Priority Ordering**: Queue items can be prioritized (high, medium, low)
- **Persistence**: Queue is persisted to AsyncStorage across app restarts
- **Retry Logic**: Failed syncs are retried with exponential backoff (max 3 attempts)
- **Conflict Resolution**: Supports multiple conflict resolution strategies
- **Failed Item Management**: Failed items are tracked separately and can be retried manually

## Usage

### Initialize the Queue

```typescript
import { syncQueue } from './services/sync/queue';

// Initialize on app start
await syncQueue.initialize();
```

### Add Items to Queue

```typescript
// Add a create operation
await syncQueue.add({
  type: 'create',
  resource: '/api/team',
  data: { name: 'New Team', organizationId: 'org-123' },
  priority: 'high',
  conflictStrategy: 'client-wins',
});

// Add an update operation
await syncQueue.add({
  type: 'update',
  resource: '/api/user/profile',
  data: { name: 'Updated Name' },
  priority: 'medium',
  conflictStrategy: 'merge',
});

// Add a delete operation
await syncQueue.add({
  type: 'delete',
  resource: '/api/team/team-123',
  data: null,
  priority: 'low',
});
```

### Sync Queue

```typescript
// Trigger sync (usually when network comes back online)
await syncQueue.sync();
```

### Get Sync Status

```typescript
const status = syncQueue.getStatus();
console.log('Queue length:', status.queueLength);
console.log('Failed items:', status.failedItems);
console.log('Is syncing:', status.isSyncing);
console.log('Last sync:', status.lastSyncAt);
```

### Manage Failed Items

```typescript
// Get all failed items
const failedItems = syncQueue.getFailedItems();

// Retry a specific failed item
await syncQueue.retryFailedItem('item-id');

// Retry all failed items
await syncQueue.retryAllFailed();

// Clear a specific failed item
await syncQueue.clearFailedItem('item-id');

// Clear all failed items
await syncQueue.clearAllFailed();
```

## Priority Levels

- **high**: Critical operations that should be synced first (e.g., user actions, important updates)
- **medium**: Normal operations (default priority)
- **low**: Non-critical operations that can be synced last (e.g., analytics, logs)

## Conflict Resolution Strategies

### server-wins (default)
Server data takes precedence. Local changes are discarded if there's a conflict.

```typescript
await syncQueue.add({
  type: 'update',
  resource: '/api/user/profile',
  data: { name: 'New Name' },
  priority: 'medium',
  conflictStrategy: 'server-wins',
});
```

### client-wins
Client data takes precedence. Forces the update with local changes.

```typescript
await syncQueue.add({
  type: 'update',
  resource: '/api/user/profile',
  data: { name: 'New Name' },
  priority: 'high',
  conflictStrategy: 'client-wins',
});
```

### merge
Attempts to merge server and client data. Combines non-conflicting fields.

```typescript
await syncQueue.add({
  type: 'update',
  resource: '/api/user/profile',
  data: { bio: 'Updated bio' },
  priority: 'medium',
  conflictStrategy: 'merge',
});
```

## Retry Logic

The sync queue implements exponential backoff for retries:

- **Attempt 1**: Immediate
- **Attempt 2**: 1 second delay
- **Attempt 3**: 2 seconds delay
- **After 3 attempts**: Item moved to failed queue

## Integration with Network State

The sync queue should be triggered when network connectivity is restored:

```typescript
import NetInfo from '@react-native-community/netinfo';
import { syncQueue } from './services/sync/queue';

NetInfo.addEventListener((state) => {
  if (state.isConnected && state.isInternetReachable) {
    // Network is back online, trigger sync
    syncQueue.sync();
  }
});
```

## Best Practices

1. **Initialize Early**: Call `syncQueue.initialize()` during app startup
2. **Use Appropriate Priorities**: Reserve 'high' priority for critical user actions
3. **Choose Conflict Strategies Wisely**: Use 'server-wins' for most cases, 'client-wins' only when necessary
4. **Monitor Failed Items**: Periodically check and handle failed items
5. **Clear Old Failed Items**: Implement a cleanup strategy for old failed items

## Error Handling

The sync queue handles various error scenarios:

- **Network Errors**: Automatically retried with exponential backoff
- **Conflict Errors (409)**: Resolved based on conflict strategy
- **Authentication Errors (401)**: Handled by API client (token refresh)
- **Other Errors**: Retried up to 3 times, then moved to failed queue

## Type Definitions

```typescript
type SyncPriority = 'high' | 'medium' | 'low';
type SyncOperationType = 'create' | 'update' | 'delete';
type ConflictStrategy = 'server-wins' | 'client-wins' | 'merge';

interface SyncQueueItem {
  id: string;
  type: SyncOperationType;
  resource: string;
  data: unknown;
  timestamp: Date;
  retryCount: number;
  priority: SyncPriority;
  conflictStrategy?: ConflictStrategy;
}

interface SyncStatus {
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncAt?: Date;
  queueLength: number;
  failedItems: number;
}
```
