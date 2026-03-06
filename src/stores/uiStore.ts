import { create } from 'zustand';
import { setItem, getItem } from '../services/storage/asyncStorage';
import { Appearance, ColorSchemeName } from 'react-native';

/**
 * Theme mode type
 */
export type ThemeMode = 'light' | 'dark' | 'auto';

/**
 * Modal state interface
 */
export interface ModalState {
  isVisible: boolean;
  title?: string;
  message?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
}

/**
 * Toast state interface
 */
export interface ToastState {
  isVisible: boolean;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}

/**
 * Navigation state interface
 */
export interface NavigationState {
  currentRoute?: string;
  previousRoute?: string;
  params?: Record<string, unknown>;
}

/**
 * UI state interface
 */
interface UIState {
  // Theme state
  themeMode: ThemeMode;
  effectiveTheme: 'light' | 'dark';

  // Navigation state
  navigation: NavigationState;

  // Modal state
  modal: ModalState;

  // Toast state
  toast: ToastState;

  // Loading overlay
  isGlobalLoading: boolean;
  loadingMessage?: string;

  // Actions
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  updateEffectiveTheme: () => void;
  setNavigationState: (state: Partial<NavigationState>) => void;
  showModal: (modal: Omit<ModalState, 'isVisible'>) => void;
  hideModal: () => void;
  showToast: (message: string, type?: ToastState['type'], duration?: number) => void;
  hideToast: () => void;
  showGlobalLoading: (message?: string) => void;
  hideGlobalLoading: () => void;
  initialize: () => Promise<void>;
  reset: () => void;
}

/**
 * UI store using Zustand
 * Manages theme state, navigation state, modals, and toasts
 * Requirement 14.4: Implement theme state (light, dark, auto)
 */
export const useUIStore = create<UIState>((set, get) => ({
  // Initial state
  themeMode: 'auto',
  effectiveTheme: 'light',
  navigation: {},
  modal: {
    isVisible: false,
  },
  toast: {
    isVisible: false,
    message: '',
    type: 'info',
  },
  isGlobalLoading: false,

  /**
   * Set theme mode and persist to storage
   * Requirement 14.4: Allow users to select app theme (light/dark mode)
   */
  setThemeMode: async (mode: ThemeMode) => {
    set({ themeMode: mode });

    // Persist theme preference
    await setItem('theme_mode', mode);

    // Update effective theme
    get().updateEffectiveTheme();
  },

  /**
   * Update effective theme based on mode and system preference
   * Requirement 14.4: Auto option follows system preference
   */
  updateEffectiveTheme: () => {
    const { themeMode } = get();

    if (themeMode === 'auto') {
      // Follow system preference
      const colorScheme: ColorSchemeName = Appearance.getColorScheme();
      set({ effectiveTheme: colorScheme === 'dark' ? 'dark' : 'light' });
    } else {
      set({ effectiveTheme: themeMode });
    }
  },

  /**
   * Set navigation state
   * Tracks current route, previous route, and navigation params
   */
  setNavigationState: (state: Partial<NavigationState>) => {
    set((prevState) => ({
      navigation: {
        ...prevState.navigation,
        ...state,
      },
    }));
  },

  /**
   * Show modal dialog
   * Requirement 14.4: Create modal state management
   */
  showModal: (modal: Omit<ModalState, 'isVisible'>) => {
    set({
      modal: {
        ...modal,
        isVisible: true,
      },
    });
  },

  /**
   * Hide modal dialog
   */
  hideModal: () => {
    set({
      modal: {
        isVisible: false,
      },
    });
  },

  /**
   * Show toast notification
   * Requirement 14.4: Create toast state management
   */
  showToast: (
    message: string,
    type: ToastState['type'] = 'info',
    duration: number = 3000
  ) => {
    set({
      toast: {
        isVisible: true,
        message,
        type,
        duration,
      },
    });

    // Auto-hide toast after duration
    setTimeout(() => {
      get().hideToast();
    }, duration);
  },

  /**
   * Hide toast notification
   */
  hideToast: () => {
    set({
      toast: {
        isVisible: false,
        message: '',
        type: 'info',
      },
    });
  },

  /**
   * Show global loading overlay
   */
  showGlobalLoading: (message?: string) => {
    set({
      isGlobalLoading: true,
      loadingMessage: message,
    });
  },

  /**
   * Hide global loading overlay
   */
  hideGlobalLoading: () => {
    set({
      isGlobalLoading: false,
      loadingMessage: undefined,
    });
  },

  /**
   * Initialize UI store
   * Loads persisted theme preference and sets up system theme listener
   */
  initialize: async () => {
    // Load persisted theme mode
    const savedThemeMode = await getItem<ThemeMode>('theme_mode');
    if (savedThemeMode) {
      set({ themeMode: savedThemeMode });
    }

    // Update effective theme
    get().updateEffectiveTheme();

    // Listen for system theme changes
    const subscription = Appearance.addChangeListener(() => {
      get().updateEffectiveTheme();
    });

    // Return cleanup function
    return () => {
      subscription.remove();
    };
  },

  /**
   * Reset store to initial state (called on logout)
   */
  reset: () => {
    set({
      themeMode: 'auto',
      effectiveTheme: 'light',
      navigation: {},
      modal: {
        isVisible: false,
      },
      toast: {
        isVisible: false,
        message: '',
        type: 'info',
      },
      isGlobalLoading: false,
      loadingMessage: undefined,
    });
  },
}));
