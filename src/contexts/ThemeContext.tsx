import React, { createContext, useContext, useEffect, ReactNode } from 'react';
import { useUIStore, ThemeMode } from '../stores/uiStore';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS, SHADOWS } from '../constants/theme';

/**
 * Theme interface
 * Requirement 14.4: Define theme structure with colors, spacing, typography
 */
export interface Theme {
  colors: typeof COLORS.light;
  spacing: typeof SPACING;
  typography: typeof TYPOGRAPHY;
  borderRadius: typeof BORDER_RADIUS;
  shadows: typeof SHADOWS;
}

/**
 * Theme context interface
 */
interface ThemeContextType {
  theme: Theme;
  themeMode: ThemeMode;
  effectiveTheme: 'light' | 'dark';
  setThemeMode: (mode: ThemeMode) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

/**
 * Theme Provider Component
 * Requirement 14.4: Create ThemeContext with theme state
 * Requirement 14.5: Persist theme preference to AsyncStorage
 */
export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const themeMode = useUIStore((state) => state.themeMode);
  const effectiveTheme = useUIStore((state) => state.effectiveTheme);
  const setThemeMode = useUIStore((state) => state.setThemeMode);
  const initialize = useUIStore((state) => state.initialize);
  const updateEffectiveTheme = useUIStore((state) => state.updateEffectiveTheme);

  useEffect(() => {
    // Initialize theme on mount
    initialize();
  }, [initialize]);

  useEffect(() => {
    // Update effective theme when mode changes
    updateEffectiveTheme();
  }, [themeMode, updateEffectiveTheme]);

  // Get current theme based on effective theme
  const theme: Theme = {
    colors: effectiveTheme === 'dark' ? COLORS.dark : COLORS.light,
    spacing: SPACING,
    typography: TYPOGRAPHY,
    borderRadius: BORDER_RADIUS,
    shadows: SHADOWS,
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themeMode,
        effectiveTheme,
        setThemeMode,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

/**
 * Hook to access theme context
 * Requirement 14.4: Provide theme access throughout the app
 */
export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
