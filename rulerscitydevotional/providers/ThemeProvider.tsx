import React, { createContext, useContext, useEffect, useState } from 'react';
import { Appearance, StatusBar } from 'react-native';
import { lightTheme, darkTheme, getSystemTheme, Theme } from '../theme';
import { useAppStore } from '../store';

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  themeMode: 'light' | 'dark' | 'system';
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const { theme: themeMode, setTheme: setThemeMode } = useAppStore();
  const [currentTheme, setCurrentTheme] = useState<Theme>(lightTheme);
  const [isDark, setIsDark] = useState(false);

  const getEffectiveTheme = (mode: 'light' | 'dark' | 'system'): 'light' | 'dark' => {
    if (mode === 'system') {
      return getSystemTheme();
    }
    return mode;
  };

  const updateTheme = (mode: 'light' | 'dark' | 'system') => {
    const effectiveTheme = getEffectiveTheme(mode);
    const theme = effectiveTheme === 'dark' ? darkTheme : lightTheme;
    setCurrentTheme(theme);
    setIsDark(effectiveTheme === 'dark');
    
    // Update status bar
    StatusBar.setBarStyle(effectiveTheme === 'dark' ? 'light-content' : 'dark-content');
  };

  useEffect(() => {
    updateTheme(themeMode);
  }, [themeMode]);

  useEffect(() => {
    // Listen to system theme changes
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      if (themeMode === 'system') {
        updateTheme('system');
      }
    });

    return () => subscription?.remove();
  }, [themeMode]);

  const toggleTheme = () => {
    const newMode = isDark ? 'light' : 'dark';
    setThemeMode(newMode);
  };

  const setTheme = (theme: 'light' | 'dark' | 'system') => {
    setThemeMode(theme);
  };

  const value: ThemeContextType = {
    theme: currentTheme,
    isDark,
    toggleTheme,
    setTheme,
    themeMode,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;
