import { create } from 'zustand';
import { Notification } from '../types';
import { notificationApi } from '../services/api/notification';

/**
 * Notification state interface
 */
interface NotificationState {
  // State
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
  hasMore: boolean;
  currentPage: number;

  // Actions
  fetchNotifications: (page?: number, limit?: number) => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  addNotification: (notification: Notification) => void;
  clearError: () => void;
  reset: () => void;
}

/**
 * Notification store using Zustand
 * Manages notifications list, unread count, and notification operations
 * Requirements: 8.5, 8.8
 */
export const useNotificationStore = create<NotificationState>((set, get) => ({
  // Initial state
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,
  hasMore: true,
  currentPage: 1,

  /**
   * Fetch notifications with pagination
   * Requirement 8.5: Display notification history
   */
  fetchNotifications: async (page: number = 1, limit: number = 20) => {
    set({ isLoading: true, error: null });

    try {
      const response = await notificationApi.getNotifications(page, limit);

      // If first page, replace notifications; otherwise append
      const notifications =
        page === 1 ? response.items : [...get().notifications, ...response.items];

      set({
        notifications,
        hasMore: response.hasMore,
        currentPage: page,
        isLoading: false,
      });

      // Also update unread count
      await get().fetchUnreadCount();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to fetch notifications';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Fetch unread notification count
   * Requirement 8.8: Support notification categories and unread count
   */
  fetchUnreadCount: async () => {
    try {
      const count = await notificationApi.getUnreadCount();
      set({ unreadCount: count });
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
      // Don't throw error for unread count fetch failures
    }
  },

  /**
   * Mark a notification as read
   * Requirement 8.5: Mark notifications as read
   */
  markAsRead: async (notificationId: string) => {
    set({ isLoading: true, error: null });

    try {
      await notificationApi.markAsRead(notificationId);

      // Update notification in the list
      set((state) => ({
        notifications: state.notifications.map((notification) =>
          notification.id === notificationId ? { ...notification, read: true } : notification
        ),
        unreadCount: Math.max(0, state.unreadCount - 1),
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to mark notification as read';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Mark all notifications as read
   * Requirement 8.5: Mark all notifications as read
   */
  markAllAsRead: async () => {
    set({ isLoading: true, error: null });

    try {
      await notificationApi.markAllAsRead();

      // Update all notifications in the list
      set((state) => ({
        notifications: state.notifications.map((notification) => ({
          ...notification,
          read: true,
        })),
        unreadCount: 0,
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to mark all notifications as read';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Delete a notification
   * Requirement 8.5: Delete notifications
   */
  deleteNotification: async (notificationId: string) => {
    set({ isLoading: true, error: null });

    try {
      await notificationApi.deleteNotification(notificationId);

      // Remove notification from the list
      set((state) => {
        const notification = state.notifications.find((n) => n.id === notificationId);
        const wasUnread = notification && !notification.read;

        return {
          notifications: state.notifications.filter((n) => n.id !== notificationId),
          unreadCount: wasUnread ? Math.max(0, state.unreadCount - 1) : state.unreadCount,
          isLoading: false,
        };
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to delete notification';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Add a new notification (used by push notification handlers and WebSocket)
   * Requirement 8.8: Real-time notification updates
   */
  addNotification: (notification: Notification) => {
    set((state) => ({
      notifications: [notification, ...state.notifications],
      unreadCount: notification.read ? state.unreadCount : state.unreadCount + 1,
    }));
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
      notifications: [],
      unreadCount: 0,
      isLoading: false,
      error: null,
      hasMore: true,
      currentPage: 1,
    });
  },
}));
