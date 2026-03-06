import { getItem, setItem } from '../storage/asyncStorage';
import { apiClient } from '../api/client';

/**
 * Priority levels for sync queue items
 */
export type SyncPriority = 'high' | 'medium' | 'low';

/**
 * Sync operation types
 */
export type SyncOperationType = 'create' | 'update' | 'delete';

/**
 * Conflict resolution strategies
 */
export type ConflictStrategy = 'server-wins' | 'client-wins' | 'merge';

/**
 * Sync queue item structure
 */
export interface SyncQueueItem {
  id: string;
  type: SyncOperationType;
  resource: string;
  data: unknown;
  timestamp: Date;
  retryCount: number;
  priority: SyncPriority;
  conflictStrategy?: ConflictStrategy;
}

/**
 * Sync status information
 */
export interface SyncStatus {
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncAt?: Date;
  queueLength: number;
  failedItems: number;
}

/**
 * Storage key for the sync queue
 */
const QUEUE_KEY = 'sync:queue';
const FAILED_QUEUE_KEY = 'sync:failed_queue';

/**
 * Maximum retry attempts before moving to failed queue
 */
const MAX_RETRY_ATTEMPTS = 3;

/**
 * Exponential backoff base delay in milliseconds
 */
const BASE_RETRY_DELAY = 1000;

/**
 * SyncQueue class manages offline actions and synchronization
 * Implements priority ordering, retry logic, and conflict resolution
 */
export class SyncQueue {
  private queue: SyncQueueItem[] = [];
  private failedQueue: SyncQueueItem[] = [];
  private isSyncing = false;
  private lastSyncAt?: Date;

  /**
   * Initializes the sync queue by loading persisted items
   */
  async initialize(): Promise<void> {
    const savedQueue = await getItem<SyncQueueItem[]>(QUEUE_KEY);
    const savedFailedQueue = await getItem<SyncQueueItem[]>(FAILED_QUEUE_KEY);
    
    this.queue = savedQueue || [];
    this.failedQueue = savedFailedQueue || [];

    // Convert timestamp strings back to Date objects
    this.queue = this.queue.map(item => ({
      ...item,
      timestamp: new Date(item.timestamp),
    }));

    this.failedQueue = this.failedQueue.map(item => ({
      ...item,
      timestamp: new Date(item.timestamp),
    }));
  }

  /**
   * Adds an item to the sync queue
   * @param item - Queue item without id, timestamp, and retryCount
   */
  async add(
    item: Omit<SyncQueueItem, 'id' | 'timestamp' | 'retryCount'>
  ): Promise<void> {
    const queueItem: SyncQueueItem = {
      ...item,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      retryCount: 0,
    };

    this.queue.push(queueItem);
    await this.persist();
  }

  /**
   * Processes the sync queue with priority ordering
   * Implements retry logic with exponential backoff
   */
  async sync(): Promise<void> {
    if (this.isSyncing || this.queue.length === 0) {
      return;
    }

    this.isSyncing = true;

    try {
      // Sort queue by priority and timestamp
      const sortedQueue = this.sortQueueByPriority([...this.queue]);

      for (const item of sortedQueue) {
        try {
          // Apply exponential backoff delay for retries
          if (item.retryCount > 0) {
            const delay = BASE_RETRY_DELAY * Math.pow(2, item.retryCount - 1);
            await this.sleep(delay);
          }

          await this.processItem(item);
          
          // Remove successfully processed item
          this.queue = this.queue.filter((i) => i.id !== item.id);
        } catch (error) {
          console.error('Sync error for item:', item.id, error);
          
          // Increment retry count
          const itemIndex = this.queue.findIndex((i) => i.id === item.id);
          if (itemIndex !== -1) {
            this.queue[itemIndex].retryCount++;

            // Move to failed queue if max retries exceeded
            if (this.queue[itemIndex].retryCount >= MAX_RETRY_ATTEMPTS) {
              this.failedQueue.push(this.queue[itemIndex]);
              this.queue = this.queue.filter((i) => i.id !== item.id);
            }
          }
        }
      }

      this.lastSyncAt = new Date();
      await this.persist();
    } finally {
      this.isSyncing = false;
    }
  }

  /**
   * Processes a single sync queue item
   * @param item - Queue item to process
   */
  private async processItem(item: SyncQueueItem): Promise<void> {
    const { type, resource, data, conflictStrategy } = item;

    try {
      switch (type) {
        case 'create':
          await apiClient.post(resource, data);
          break;
        case 'update':
          await this.handleUpdate(resource, data, conflictStrategy);
          break;
        case 'delete':
          await apiClient.delete(resource);
          break;
      }
    } catch (error: unknown) {
      // Handle conflict errors (409)
      if (this.isConflictError(error)) {
        await this.handleConflict(item, error);
      } else {
        throw error;
      }
    }
  }

  /**
   * Handles update operations with conflict resolution
   */
  private async handleUpdate(
    resource: string,
    data: unknown,
    conflictStrategy: ConflictStrategy = 'server-wins'
  ): Promise<void> {
    try {
      await apiClient.put(resource, data);
    } catch (error: unknown) {
      if (this.isConflictError(error)) {
        // Apply conflict resolution strategy
        switch (conflictStrategy) {
          case 'server-wins':
            // Do nothing, server data takes precedence
            console.log('Conflict resolved: server-wins');
            break;
          case 'client-wins':
            // Force update with client data
            if (typeof data === 'object' && data !== null) {
              await apiClient.put(resource, { ...data, force: true });
            } else {
              await apiClient.put(resource, data);
            }
            break;
          case 'merge':
            // Attempt to merge data (requires server support)
            await this.mergeConflict(resource, data, error);
            break;
        }
      } else {
        throw error;
      }
    }
  }

  /**
   * Handles conflict resolution
   */
  private async handleConflict(item: SyncQueueItem, error: unknown): Promise<void> {
    const strategy = item.conflictStrategy || 'server-wins';

    switch (strategy) {
      case 'server-wins':
        // Accept server version, discard local changes
        console.log(`Conflict resolved for ${item.id}: server-wins`);
        break;
      case 'client-wins':
        // Retry with force flag
        throw error; // Will be retried
      case 'merge':
        // Attempt merge (implementation depends on data structure)
        await this.mergeConflict(item.resource, item.data, error);
        break;
    }
  }

  /**
   * Attempts to merge conflicting data
   */
  private async mergeConflict(
    resource: string,
    localData: unknown,
    _error: unknown
  ): Promise<void> {
    // Get server version
    const serverData = await apiClient.get(resource);

    // Simple merge strategy: combine non-conflicting fields
    // In production, this would need more sophisticated logic
    if (
      typeof serverData === 'object' &&
      serverData !== null &&
      typeof localData === 'object' &&
      localData !== null
    ) {
      const merged = {
        ...serverData,
        ...localData,
      };
      await apiClient.put(resource, merged);
    } else {
      // If data is not an object, use client data
      await apiClient.put(resource, localData);
    }
  }

  /**
   * Checks if an error is a conflict error (409)
   */
  private isConflictError(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'response' in error &&
      typeof (error as { response?: { status?: number } }).response === 'object' &&
      (error as { response: { status: number } }).response.status === 409
    );
  }

  /**
   * Sorts queue items by priority and timestamp
   * High priority items are processed first, then by timestamp (oldest first)
   */
  private sortQueueByPriority(queue: SyncQueueItem[]): SyncQueueItem[] {
    const priorityOrder: Record<SyncPriority, number> = {
      high: 0,
      medium: 1,
      low: 2,
    };

    return queue.sort((a, b) => {
      // First sort by priority
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      // Then sort by timestamp (oldest first)
      return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
    });
  }

  /**
   * Persists the queue to AsyncStorage
   */
  private async persist(): Promise<void> {
    await setItem(QUEUE_KEY, this.queue);
    await setItem(FAILED_QUEUE_KEY, this.failedQueue);
  }

  /**
   * Sleep utility for retry delays
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Gets the current sync status
   */
  getStatus(): SyncStatus {
    return {
      isOnline: true, // This should be determined by network state
      isSyncing: this.isSyncing,
      lastSyncAt: this.lastSyncAt,
      queueLength: this.queue.length,
      failedItems: this.failedQueue.length,
    };
  }

  /**
   * Gets all queued items
   */
  getQueue(): SyncQueueItem[] {
    return [...this.queue];
  }

  /**
   * Gets all failed items
   */
  getFailedItems(): SyncQueueItem[] {
    return [...this.failedQueue];
  }

  /**
   * Retries a failed item by moving it back to the main queue
   */
  async retryFailedItem(itemId: string): Promise<void> {
    const itemIndex = this.failedQueue.findIndex((i) => i.id === itemId);
    
    if (itemIndex !== -1) {
      const item = this.failedQueue[itemIndex];
      item.retryCount = 0; // Reset retry count
      
      this.queue.push(item);
      this.failedQueue = this.failedQueue.filter((i) => i.id !== itemId);
      
      await this.persist();
    }
  }

  /**
   * Retries all failed items
   */
  async retryAllFailed(): Promise<void> {
    this.failedQueue.forEach((item) => {
      item.retryCount = 0;
      this.queue.push(item);
    });
    
    this.failedQueue = [];
    await this.persist();
  }

  /**
   * Clears a failed item permanently
   */
  async clearFailedItem(itemId: string): Promise<void> {
    this.failedQueue = this.failedQueue.filter((i) => i.id !== itemId);
    await this.persist();
  }

  /**
   * Clears all failed items permanently
   */
  async clearAllFailed(): Promise<void> {
    this.failedQueue = [];
    await this.persist();
  }

  /**
   * Clears the entire queue (use with caution)
   */
  async clearQueue(): Promise<void> {
    this.queue = [];
    await this.persist();
  }
}

/**
 * Singleton instance of SyncQueue
 */
export const syncQueue = new SyncQueue();
