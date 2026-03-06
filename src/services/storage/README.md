# Storage Services

This directory contains the storage infrastructure for the mobile app, providing secure token storage, general data persistence, and cache management with TTL support.

## Services

### 1. SecureStore (`secureStorage.ts`)

Wrapper for Expo SecureStore, used for storing sensitive data like authentication tokens.

**Usage:**
```typescript
import { setSecureItem, getSecureItem, removeSecureItem } from '@/services/storage';

// Store a token
await setSecureItem('accessToken', 'your-token-here');

// Retrieve a token
const token = await getSecureItem('accessToken');

// Remove a token
await removeSecureItem('accessToken');
```

**Best Practices:**
- Use for authentication tokens, API keys, and other sensitive data
- Data is encrypted and stored in the device's secure storage (Keychain on iOS, Keystore on Android)
- Values must be strings

### 2. AsyncStorage (`asyncStorage.ts`)

Wrapper for React Native AsyncStorage, used for general app data persistence.

**Usage:**
```typescript
import { setItem, getItem, removeItem, clear } from '@/services/storage';

// Store data (automatically serialized to JSON)
await setItem('userPreferences', { theme: 'dark', language: 'en' });

// Retrieve data (automatically deserialized from JSON)
const prefs = await getItem<UserPreferences>('userPreferences');

// Remove data
await removeItem('userPreferences');

// Clear all data (use with caution!)
await clear();
```

**Best Practices:**
- Use for user preferences, settings, and non-sensitive app data
- Data is automatically serialized/deserialized as JSON
- Supports any JSON-serializable data type

### 3. Cache Manager (`cache.ts`)

Cache management system with TTL (time-to-live) support for optimizing API responses.

**Usage:**
```typescript
import { cacheManager } from '@/services/storage';

// Cache data with default TTL (1 hour)
await cacheManager.set('dashboard-data', dashboardData);

// Cache data with custom TTL (30 minutes)
await cacheManager.set('analytics-data', analyticsData, 1800);

// Retrieve cached data (returns null if expired or not found)
const data = await cacheManager.get<DashboardData>('dashboard-data');

// Check if cache entry exists and is valid
const hasCache = await cacheManager.has('dashboard-data');

// Remove cached data
await cacheManager.remove('dashboard-data');

// Clear all cache (note: requires key tracking implementation)
await cacheManager.clear();
```

**Best Practices:**
- Use for API responses that don't change frequently
- Set appropriate TTL based on data freshness requirements
- Default TTL is 3600 seconds (1 hour)
- Cache keys are automatically prefixed with 'cache:' to avoid conflicts

## Architecture

```
storage/
├── secureStorage.ts    # Expo SecureStore wrapper for sensitive data
├── asyncStorage.ts     # AsyncStorage wrapper for general data
├── cache.ts           # Cache manager with TTL support
├── index.ts           # Exports all storage services
└── README.md          # This file
```

## Requirements Mapping

This implementation satisfies the following requirements:

- **Requirement 9.7**: Offline support with local data persistence using AsyncStorage
- **Requirement 20.1**: Secure token storage using Expo SecureStore
- **Requirement 20.2**: Encrypted sensitive data storage

## Error Handling

All storage operations include error handling:
- Errors are logged to the console for debugging
- SecureStore operations throw errors on failure
- AsyncStorage operations return null on retrieval errors
- Cache operations handle expired entries automatically

## Testing

To test the storage services:

```typescript
import { setSecureItem, getSecureItem } from '@/services/storage';
import { cacheManager } from '@/services/storage';

// Test secure storage
await setSecureItem('test-key', 'test-value');
const value = await getSecureItem('test-key');
console.log('Secure storage test:', value === 'test-value' ? 'PASS' : 'FAIL');

// Test cache with TTL
await cacheManager.set('test-cache', { data: 'test' }, 5); // 5 second TTL
const cached = await cacheManager.get('test-cache');
console.log('Cache test:', cached !== null ? 'PASS' : 'FAIL');

// Wait for expiration
await new Promise(resolve => setTimeout(resolve, 6000));
const expired = await cacheManager.get('test-cache');
console.log('Cache expiration test:', expired === null ? 'PASS' : 'FAIL');
```

## Future Enhancements

- Implement cache key tracking for full cache clearing
- Add cache size limits and LRU eviction
- Add encryption for AsyncStorage data
- Add storage usage monitoring and cleanup
- Add batch operations for better performance
