import { apiClient } from './client';
import { Notification, PaginatedResponse } from '../../types';

/**
 * Push token registration data
 */
export interface PushTokenData {
  token: string;
  platform: 'ios' | 'android';
  deviceId: string;
}

/**
 * Notification API service
 * Handles notification operations including listing, marking as read, and push token registration
 */
export const notificationApi = {
  /**
   * Get notifications with pagination
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 20)
   * @returns Paginated list of notifications
   */
  getNotifications: (
    page: number = 1,
    limit: number = 20
  ): Promise<PaginatedResponse<Notification>> =>
    apiClient.get<PaginatedResponse<Notification>>(
      `/api/notifications?page=${page}&limit=${limit}`
    ),

  /**
   * Mark a specific notification as read
   * @param notificationId - Notification ID
   */
  markAsRead: (notificationId: string): Promise<void> =>
    apiClient.put<void>(`/api/notifications/${notificationId}/read`),

  /**
   * Mark all notifications as read
   */
  markAllAsRead: (): Promise<void> => apiClient.put<void>('/api/notifications/read-all'),

  /**
   * Delete a specific notification
   * @param notificationId - Notification ID
   */
  deleteNotification: (notificationId: string): Promise<void> =>
    apiClient.delete<void>(`/api/notifications/${notificationId}`),

  /**
   * Register device push notification token
   * @param token - Expo push token
   * @param platform - Device platform (ios or android)
   * @param deviceId - Unique device identifier
   */
  registerPushToken: (
    token: string,
    platform: 'ios' | 'android',
    deviceId: string
  ): Promise<void> =>
    apiClient.post<void>('/api/notifications/register', { token, platform, deviceId }),

  /**
   * Unregister device push notification token
   * @param deviceId - Unique device identifier
   */
  unregisterPushToken: (deviceId: string): Promise<void> =>
    apiClient.delete<void>(`/api/notifications/register/${deviceId}`),

  /**
   * Get unread notification count
   * @returns Number of unread notifications
   */
  getUnreadCount: (): Promise<number> => apiClient.get<number>('/api/notifications/unread-count'),
};
