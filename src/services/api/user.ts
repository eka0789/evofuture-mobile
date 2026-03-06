import { apiClient } from './client';
import { User, UserPreferences, PaginatedResponse } from '../../types';

/**
 * Activity interface for user activity history
 */
export interface Activity {
  id: string;
  userId: string;
  type: string;
  description: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

/**
 * User API service
 * Handles user profile, settings, and activity operations
 */
export const userApi = {
  /**
   * Get current user profile
   * @returns User profile data
   */
  getProfile: (): Promise<User> => apiClient.get<User>('/api/user/profile'),

  /**
   * Update user profile
   * @param data - Partial user data to update
   * @returns Updated user profile
   */
  updateProfile: (data: Partial<User>): Promise<User> =>
    apiClient.put<User>('/api/user/profile', data),

  /**
   * Change user password
   * @param currentPassword - Current password for verification
   * @param newPassword - New password to set
   */
  changePassword: (currentPassword: string, newPassword: string): Promise<void> =>
    apiClient.post<void>('/api/user/password', { currentPassword, newPassword }),

  /**
   * Get user settings and preferences
   * @returns User preferences
   */
  getSettings: (): Promise<UserPreferences> => apiClient.get<UserPreferences>('/api/user/settings'),

  /**
   * Update user settings and preferences
   * @param settings - Partial settings to update
   * @returns Updated user preferences
   */
  updateSettings: (settings: Partial<UserPreferences>): Promise<UserPreferences> =>
    apiClient.put<UserPreferences>('/api/user/settings', settings),

  /**
   * Get user activity history with pagination
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 20)
   * @returns Paginated list of activities
   */
  getActivities: (page: number = 1, limit: number = 20): Promise<PaginatedResponse<Activity>> =>
    apiClient.get<PaginatedResponse<Activity>>(`/api/activities?page=${page}&limit=${limit}`),
};
