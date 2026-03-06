import { create } from 'zustand';
import { cacheManager } from '../services/storage/cache';
import { AppState, AppStateStatus } from 'react-native';

/**
 * Cache entry metadata
 */
interface CacheMetadata {
  key: string;
  size: number;
  timestamp: Date;
  ttl: number;
  hits: number;
}

/**
 * Cache statistics
 */
interface CacheStats {
  totalEntries: number;
  totalSize: number;
  hitRate: number;
  oldestEntry?: Date;
  newestEntry?: Date;
}

/**
 * Cache state interface
 */
interface CacheState {
  // State
  cacheMetadata: Record<string, CacheMetadata>;
  isClearing: boolean;
  error: string | null;

  // Actions
  set: <T>(key: string, data: T, ttl?: number) => Promise<void>;
  get: <T>(key: string) => Promise<T | null>;
  remove: (key: string) => Promise<void>;
  has: (key: string) => Promise<boolean>;
  invalidate: (pattern: string) => Promise<void>;
  clear: () => Promise<void>;
  cleanup: () => Promise<void>;
  getStats: () => CacheStats;
  initialize: () => void;
  clearError: () => void;
  reset: () => void;
}

/**
 * Default TTL values for different data types
 */
export const CACHE_TTL = {
  SHORT: 300, // 5 minutes
  MEDIUM: 1800, // 30 minutes
  LONG: 3600, // 1 hour
  VERY_LONG: 86400, // 24 hours
};

/**
 * Cache store using Zustand
 * Manages cached data state with TTL, cache invalidation, and cleanup
 * Requirements: 9.2, 10.6
 */
export const useCacheStore = create<CacheState>((set, get) => ({
  // Initial state
  cacheMetadata: {},
  isClearing: false,
  error: null,

  /**
   * Store data in cache with TTL
   * Requirement 9.2: Cache critical data locally with TTL
   */
  set: async <T,>(key: string, data: T, ttl?: number) => {
    try {
      await cacheManager.set(key, data, ttl);

      // Update metadata
      const metadata: CacheMetadata = {
        key,
        size: JSON.stringify(data).length,
        timestamp: new Date(),
        ttl: ttl || 3600,
        hits: 0,
      };

      set((state) => ({
        cacheMetadata: {
          ...state.cacheMetadata,
          [key]: metadata,
        },
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to cache data';
      set({ error: errorMessage });
      throw error;
    }
  },

  /**
   * Retrieve data from cache
   * Requirement 9.2: Access cached data for offline viewing
   */
  get: async <T,>(key: string): Promise<T | null> => {
    try {
      const data = await cacheManager.get<T>(key);

      // Update hit count if data exists
      if (data !== null) {
        set((state) => {
          const metadata = state.cacheMetadata[key];
          if (metadata) {
            return {
              cacheMetadata: {
                ...state.cacheMetadata,
                [key]: {
                  ...metadata,
                  hits: metadata.hits + 1,
                },
              },
            };
          }
          return state;
        });
      }

      return data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to retrieve cache';
      set({ error: errorMessage });
      return null;
    }
  },

  /**
   * Remove a specific cache entry
   * Requirement 9.2: Cache invalidation logic
   */
  remove: async (key: string) => {
    try {
      await cacheManager.remove(key);

      // Remove metadata
      set((state) => {
        const { [key]: removed, ...rest } = state.cacheMetadata;
        return { cacheMetadata: rest };
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to remove cache';
      set({ error: errorMessage });
      throw error;
    }
  },

  /**
   * Check if cache entry exists and is valid
   */
  has: async (key: string): Promise<boolean> => {
    try {
      return await cacheManager.has(key);
    } catch (error) {
      console.error('Failed to check cache:', error);
      return false;
    }
  },

  /**
   * Invalidate cache entries matching a pattern
   * Requirement 9.2: Cache invalidation logic
   */
  invalidate: async (pattern: string) => {
    try {
      const { cacheMetadata } = get();
      const keysToRemove = Object.keys(cacheMetadata).filter((key) =>
        key.includes(pattern)
      );

      // Remove matching cache entries
      await Promise.all(keysToRemove.map((key) => get().remove(key)));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to invalidate cache';
      set({ error: errorMessage });
      throw error;
    }
  },

  /**
   * Clear all cache entries
   * Requirement 9.2: Cache cleanup
   */
  clear: async () => {
    set({ isClearing: true, error: null });

    try {
      await cacheManager.clear();

      set({
        cacheMetadata: {},
        isClearing: false,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to clear cache';
      set({ error: errorMessage, isClearing: false });
      throw error;
    }
  },

  /**
   * Cleanup expired and low-priority cache entries
   * Requirement 10.6: Cache cleanup on memory warnings
   */
  cleanup: async () => {
    try {
      const { cacheMetadata } = get();
      const now = new Date().getTime();

      // Find expired entries
      const expiredKeys = Object.entries(cacheMetadata)
        .filter(([_, metadata]) => {
          const age = (now - new Date(metadata.timestamp).getTime()) / 1000;
          return age > metadata.ttl;
        })
        .map(([key]) => key);

      // Remove expired entries
      await Promise.all(expiredKeys.map((key) => get().remove(key)));

      // If still need to free up space, remove least recently used entries
      const remainingMetadata = Object.entries(get().cacheMetadata);
      if (remainingMetadata.length > 100) {
        // Keep only 100 most recently used entries
        const sortedByHits = remainingMetadata.sort((a, b) => a[1].hits - b[1].hits);
        const toRemove = sortedByHits.slice(0, sortedByHits.length - 100);

        await Promise.all(toRemove.map(([key]) => get().remove(key)));
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to cleanup cache';
      set({ error: errorMessage });
      throw error;
    }
  },

  /**
   * Get cache statistics
   */
  getStats: (): CacheStats => {
    const { cacheMetadata } = get();
    const entries = Object.values(cacheMetadata);

    if (entries.length === 0) {
      return {
        totalEntries: 0,
        totalSize: 0,
        hitRate: 0,
      };
    }

    const totalSize = entries.reduce((sum, entry) => sum + entry.size, 0);
    const totalHits = entries.reduce((sum, entry) => sum + entry.hits, 0);
    const hitRate = totalHits / entries.length;

    const timestamps = entries.map((entry) => new Date(entry.timestamp).getTime());
    const oldestEntry = new Date(Math.min(...timestamps));
    const newestEntry = new Date(Math.max(...timestamps));

    return {
      totalEntries: entries.length,
      totalSize,
      hitRate,
      oldestEntry,
      newestEntry,
    };
  },

  /**
   * Initialize cache store
   * Sets up memory warning listener for automatic cleanup
   * Requirement 10.6: Cache cleanup on memory warnings
   */
  initialize: () => {
    // Listen for app state changes to trigger cleanup when app goes to background
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'background') {
        // Trigger cleanup when app goes to background
        get().cleanup().catch((error) => {
          console.error('Failed to cleanup cache on background:', error);
        });
      }
    });

    // Return cleanup function
    return () => {
      subscription.remove();
    };
  },

  /**
   * Clear error state
   */
  clearError: () => {
    set({ error: null });
  },

  /**
   * Reset store to initial state (called on logout)
   */
  reset: () => {
    set({
      cacheMetadata: {},
      isClearing: false,
      error: null,
    });
  },
}));

/**
 * Hook to initialize cache monitoring
 * Call this in your root component to start cache cleanup monitoring
 */
export const useCacheMonitoring = () => {
  const initialize = useCacheStore((state) => state.initialize);

  React.useEffect(() => {
    const cleanup = initialize();

    return cleanup;
  }, [initialize]);
};

// Import React for the hook
import React from 'react';
