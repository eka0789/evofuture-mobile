import { getItem, setItem, removeItem } from './asyncStorage';

/**
 * Cache entry structure with TTL support
 */
interface CacheEntry<T> {
  key: string;
  data: T;
  timestamp: Date;
  ttl: number; // Time to live in seconds
}

/**
 * Default TTL: 1 hour
 */
const DEFAULT_TTL = 3600;

/**
 * Cache Manager class for managing cached data with TTL support
 */
export class CacheManager {
  /**
   * Stores data in cache with a TTL
   * @param key - Cache key
   * @param data - Data to cache
   * @param ttl - Time to live in seconds (default: 1 hour)
   */
  async set<T>(key: string, data: T, ttl: number = DEFAULT_TTL): Promise<void> {
    const cacheEntry: CacheEntry<T> = {
      key,
      data,
      timestamp: new Date(),
      ttl,
    };
    await setItem(`cache:${key}`, cacheEntry);
  }

  /**
   * Retrieves data from cache if not expired
   * @param key - Cache key
   * @returns Cached data or null if expired/not found
   */
  async get<T>(key: string): Promise<T | null> {
    const cacheEntry = await getItem<CacheEntry<T>>(`cache:${key}`);

    if (!cacheEntry) {
      return null;
    }

    const now = new Date().getTime();
    const cacheTime = new Date(cacheEntry.timestamp).getTime();
    const age = (now - cacheTime) / 1000; // Age in seconds

    if (age > cacheEntry.ttl) {
      // Cache expired, remove it
      await this.remove(key);
      return null;
    }

    return cacheEntry.data;
  }

  /**
   * Removes a cached item
   * @param key - Cache key
   */
  async remove(key: string): Promise<void> {
    await removeItem(`cache:${key}`);
  }

  /**
   * Clears all cache entries
   * Note: This clears all items with 'cache:' prefix
   */
  async clear(): Promise<void> {
    // Implementation note: AsyncStorage doesn't provide a way to list all keys
    // In a production app, you might want to maintain a separate index of cache keys
    // For now, this is a placeholder that would need to be implemented based on your needs
    console.warn('Cache clear not fully implemented - requires key tracking');
  }

  /**
   * Checks if a cache entry exists and is not expired
   * @param key - Cache key
   * @returns true if cache entry exists and is valid
   */
  async has(key: string): Promise<boolean> {
    const data = await this.get(key);
    return data !== null;
  }
}

/**
 * Singleton instance of CacheManager
 */
export const cacheManager = new CacheManager();
