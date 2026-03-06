import { create } from 'zustand';
import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { syncQueue, SyncStatus, SyncQueueItem } from '../services/sync/queue';

/**
 * Sync state interface
 */
interface SyncState {
  // State
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncAt: Date | null;
  queueLength: number;
  failedItems: number;
  error: string | null;

  // Actions
  initialize: () => Promise<void>;
  setOnlineStatus: (isOnline: boolean) => void;
  triggerSync: () => Promise<void>;
  updateStatus: () => void;
  getQueueItems: () => SyncQueueItem[];
  getFailedItems: () => SyncQueueItem[];
  retryFailedItem: (itemId: string) => Promise<void>;
  retryAllFailed: () => Promise<void>;
  clearFailedItem: (itemId: string) => Promise<void>;
  clearAllFailed: () => Promise<void>;
  clearError: () => void;
  reset: () => void;
}

/**
 * Sync store using Zustand
 * Manages offline queue state, sync status, and network state monitoring
 * Requirements: 9.1, 9.6
 */
export const useSyncStore = create<SyncState>((set, get) => ({
  // Initial state
  isOnline: true,
  isSyncing: false,
  lastSyncAt: null,
  queueLength: 0,
  failedItems: 0,
  error: null,

  /**
   * Initialize sync queue and network monitoring
   * Requirement 9.1: Initialize offline queue and network state
   */
  initialize: async () => {
    try {
      // Initialize sync queue
      await syncQueue.initialize();

      // Update initial status
      get().updateStatus();

      // Set up network state monitoring
      const unsubscribe = NetInfo.addEventListener((state) => {
        const isOnline = state.isConnected && state.isInternetReachable !== false;
        get().setOnlineStatus(isOnline);

        // Trigger sync when coming back online
        if (isOnline && get().queueLength > 0) {
          get().triggerSync();
        }
      });

      // Store unsubscribe function for cleanup
      // Note: In a real app, you'd want to store this and call it on unmount
      return unsubscribe;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to initialize sync';
      set({ error: errorMessage });
      throw error;
    }
  },

  /**
   * Set online status
   * Requirement 9.6: Track network state (isOnline, isSyncing)
   */
  setOnlineStatus: (isOnline: boolean) => {
    set({ isOnline });
  },

  /**
   * Trigger synchronization
   * Requirement 9.1: Process offline queue when connectivity restored
   */
  triggerSync: async () => {
    const { isOnline, isSyncing } = get();

    if (!isOnline || isSyncing) {
      return;
    }

    set({ isSyncing: true, error: null });

    try {
      await syncQueue.sync();

      // Update status after sync
      get().updateStatus();

      set({
        isSyncing: false,
        lastSyncAt: new Date(),
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Sync failed';
      set({
        error: errorMessage,
        isSyncing: false,
      });
      throw error;
    }
  },

  /**
   * Update sync status from queue
   * Requirement 9.6: Track sync status (queue length, failed items)
   */
  updateStatus: () => {
    const status: SyncStatus = syncQueue.getStatus();
    set({
      isSyncing: status.isSyncing,
      lastSyncAt: status.lastSyncAt || null,
      queueLength: status.queueLength,
      failedItems: status.failedItems,
    });
  },

  /**
   * Get all queued items
   */
  getQueueItems: () => {
    return syncQueue.getQueue();
  },

  /**
   * Get all failed items
   */
  getFailedItems: () => {
    return syncQueue.getFailedItems();
  },

  /**
   * Retry a specific failed item
   */
  retryFailedItem: async (itemId: string) => {
    try {
      await syncQueue.retryFailedItem(itemId);
      get().updateStatus();

      // Trigger sync if online
      if (get().isOnline) {
        await get().triggerSync();
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to retry item';
      set({ error: errorMessage });
      throw error;
    }
  },

  /**
   * Retry all failed items
   */
  retryAllFailed: async () => {
    try {
      await syncQueue.retryAllFailed();
      get().updateStatus();

      // Trigger sync if online
      if (get().isOnline) {
        await get().triggerSync();
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to retry all items';
      set({ error: errorMessage });
      throw error;
    }
  },

  /**
   * Clear a specific failed item
   */
  clearFailedItem: async (itemId: string) => {
    try {
      await syncQueue.clearFailedItem(itemId);
      get().updateStatus();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to clear item';
      set({ error: errorMessage });
      throw error;
    }
  },

  /**
   * Clear all failed items
   */
  clearAllFailed: async () => {
    try {
      await syncQueue.clearAllFailed();
      get().updateStatus();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to clear all items';
      set({ error: errorMessage });
      throw error;
    }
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
      isOnline: true,
      isSyncing: false,
      lastSyncAt: null,
      queueLength: 0,
      failedItems: 0,
      error: null,
    });
  },
}));

/**
 * Hook to initialize sync monitoring
 * Call this in your root component to start network monitoring
 */
export const useSyncMonitoring = () => {
  const initialize = useSyncStore((state) => state.initialize);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    const setup = async () => {
      unsubscribe = await initialize();
    };

    setup();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [initialize]);
};
