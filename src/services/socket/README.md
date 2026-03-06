# WebSocket Service

This directory contains the WebSocket client implementation using Socket.IO for real-time communication with the backend server.

## Files

- **client.ts**: Core WebSocket client with connection lifecycle management
- **events.ts**: Event handler setup and cleanup functions
- **index.ts**: Public API exports

## Features

### Connection Management
- Automatic authentication using JWT tokens from secure storage
- Connection lifecycle handling (connect, disconnect, reconnect)
- Exponential backoff for reconnection (max 5 attempts)
- Reconnection delays: 1s, 2s, 4s, 8s, 16s

### Event Handling
- Type-safe event handlers for real-time updates
- Support for team, organization, notification, and user events
- Easy setup and cleanup of event handlers

### App State Integration
- Automatic disconnect when app goes to background
- Automatic reconnect when app returns to foreground
- Efficient resource management

## Usage

### Basic Connection

```typescript
import { socketClient } from './services/socket/client';
import { setupSocketEventHandlers, cleanupSocketEventHandlers } from './services/socket/events';

// Connect to WebSocket server
await socketClient.connect();

// Set up event handlers
setupSocketEventHandlers();

// Later, when disconnecting
cleanupSocketEventHandlers();
socketClient.disconnect();
```

### Using the Hook (Recommended)

The recommended way to use WebSocket in React components is through the `useSocket` hook (to be implemented in Task 12.1):

```typescript
import { useSocket } from '../hooks/useSocket';

function MyComponent() {
  const { isConnected, emit } = useSocket();

  // The hook automatically handles connection lifecycle
  // based on authentication state and app state (foreground/background)

  return (
    <View>
      <Text>Connected: {isConnected ? 'Yes' : 'No'}</Text>
    </View>
  );
}
```

### Custom Event Handlers

You can register custom event handlers:

```typescript
import { socketClient } from './services/socket/client';

// Register a handler
socketClient.on('custom:event', (data) => {
  console.log('Custom event received:', data);
});

// Emit an event
socketClient.emit('custom:action', { foo: 'bar' });

// Remove a handler
socketClient.off('custom:event');
```

## Configuration

WebSocket URL is configured in `src/constants/config.ts`:

```typescript
export const WS_BASE_URL = process.env.WS_BASE_URL || 'ws://localhost:3000';
```

## Reconnection Strategy

The client implements exponential backoff for reconnection:

1. **Attempt 1**: Wait 1 second
2. **Attempt 2**: Wait 2 seconds
3. **Attempt 3**: Wait 4 seconds
4. **Attempt 4**: Wait 8 seconds
5. **Attempt 5**: Wait 16 seconds

After 5 failed attempts, the client gives up and disconnects.

## Event Types

### Team Events
- `team:update` - Team information updated
- `team:member:added` - New member added to team
- `team:member:removed` - Member removed from team

### Organization Events
- `organization:update` - Organization information updated

### Notification Events
- `notification:new` - New notification received

### User Events
- `user:update` - User information updated

## Integration with Stores

Event handlers are designed to integrate with Zustand stores (to be implemented in Task 3):

```typescript
// Example integration (will be uncommented when stores are ready)
socketClient.on('team:update', (data) => {
  useTeamStore.getState().updateTeam(data.teamId, data.changes);
});
```

## Error Handling

The client handles various error scenarios:

- **No authentication token**: Throws error on connect attempt
- **Connection errors**: Automatically attempts reconnection
- **Server disconnect**: Attempts reconnection
- **Network issues**: Attempts reconnection with exponential backoff

## Requirements Validation

This implementation satisfies the following requirements:

- **7.1**: WebSocket connection maintained when app is in foreground
- **7.4**: Graceful disconnect when app moves to background
- **7.5**: Reconnect when app returns to foreground
- **7.6**: Reconnection with exponential backoff on connection failure

## Next Steps

1. **Task 3.x**: Implement Zustand stores for state management
2. **Task 12.1**: Create `useSocket` hook with app state integration
3. **Task 12.2**: Integrate event handlers with stores
4. **Task 12.3**: Add connection status UI indicators
