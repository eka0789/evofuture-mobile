import { create } from 'zustand';
import { User, UserPreferences } from '../types';
import { userApi, Activity } from '../services/api/user';

/**
 * User state interface
 */
interface UserState {
  // State
  profile: User | null;
  preferences: UserPreferences | null;
  activities: Activity[];
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchProfile: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  fetchPreferences: () => Promise<void>;
  updatePreferences: (settings: Partial<UserPreferences>) => Promise<void>;
  fetchActivities: (page?: number, limit?: number) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  setProfile: (profile: User) => void;
  setPreferences: (preferences: UserPreferences) => void;
  clearError: () => void;
  reset: () => void;
}

/**
 * User store using Zustand
 * Manages user profile, preferences, settings, and activity history
 * Requirements: 4.1, 4.3, 14.2, 14.5
 */
export const useUserStore = create<UserState>((set, get) => ({
  // Initial state
  profile: null,
  preferences: null,
  activities: [],
  isLoading: false,
  error: null,

  /**
   * Fetch user profile from API
   * Requirement 4.1: Display user profile information
   */
  fetchProfile: async () => {
    set({ isLoading: true, error: null });

    try {
      const profile = await userApi.getProfile();
      set({ profile, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch profile';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Update user profile
   * Requirement 4.3: Save profile changes and display confirmation
   */
  updateProfile: async (data: Partial<User>) => {
    set({ isLoading: true, error: null });

    try {
      const updatedProfile = await userApi.updateProfile(data);
      set({ profile: updatedProfile, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update profile';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Fetch user preferences and settings
   * Requirement 14.2: Allow users to enable/disable biometric authentication
   * Requirement 14.5: Persist user preferences
   */
  fetchPreferences: async () => {
    set({ isLoading: true, error: null });

    try {
      const preferences = await userApi.getSettings();
      set({ preferences, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch preferences';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Update user preferences and settings
   * Requirement 14.2: Configure notification preferences, biometric auth, theme
   * Requirement 14.5: Persist user preferences using Storage_Manager
   */
  updatePreferences: async (settings: Partial<UserPreferences>) => {
    set({ isLoading: true, error: null });

    try {
      const updatedPreferences = await userApi.updateSettings(settings);
      set({ preferences: updatedPreferences, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update preferences';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Fetch user activity history
   * Requirement 4.1: Display user activity history
   */
  fetchActivities: async (page: number = 1, limit: number = 20) => {
    set({ isLoading: true, error: null });

    try {
      const response = await userApi.getActivities(page, limit);
      
      // If first page, replace activities; otherwise append
      const activities = page === 1 ? response.items : [...get().activities, ...response.items];
      
      set({ activities, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch activities';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Change user password
   * Requirement 4.7: Allow users to change password
   */
  changePassword: async (currentPassword: string, newPassword: string) => {
    set({ isLoading: true, error: null });

    try {
      await userApi.changePassword(currentPassword, newPassword);
      set({ isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to change password';
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  /**
   * Set user profile directly (used by auth store or WebSocket updates)
   */
  setProfile: (profile: User) => {
    set({ profile });
  },

  /**
   * Set user preferences directly (used for local updates)
   */
  setPreferences: (preferences: UserPreferences) => {
    set({ preferences });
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
      profile: null,
      preferences: null,
      activities: [],
      isLoading: false,
      error: null,
    });
  },
}));
