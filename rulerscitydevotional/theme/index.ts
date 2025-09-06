import { Appearance } from 'react-native';

// Color Palette
export const colors = {
  // Primary Colors
  primary: {
    50: '#f5f3ff',
    100: '#ede9fe',
    200: '#ddd6fe',
    300: '#c4b5fd',
    400: '#a78bfa',
    500: '#8b5cf6',
    600: '#7c3aed',
    700: '#6d28d9',
    800: '#5b21b6',
    900: '#4c1d95',
    950: '#2e1065',
  },
  
  // Secondary Colors
  secondary: {
    50: '#f0f9ff',
    100: '#e0f2fe',
    200: '#bae6fd',
    300: '#7dd3fc',
    400: '#38bdf8',
    500: '#0ea5e9',
    600: '#0284c7',
    700: '#0369a1',
    800: '#075985',
    900: '#0c4a6e',
    950: '#082f49',
  },
  
  // Neutral Colors
  neutral: {
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#e5e5e5',
    300: '#d4d4d4',
    400: '#a3a3a3',
    500: '#737373',
    600: '#525252',
    700: '#404040',
    800: '#262626',
    900: '#171717',
    950: '#0a0a0a',
  },
  
  // Semantic Colors
  success: {
    50: '#f0fdf4',
    100: '#dcfce7',
    200: '#bbf7d0',
    300: '#86efac',
    400: '#4ade80',
    500: '#22c55e',
    600: '#16a34a',
    700: '#15803d',
    800: '#166534',
    900: '#14532d',
    950: '#052e16',
  },
  
  warning: {
    50: '#fffbeb',
    100: '#fef3c7',
    200: '#fde68a',
    300: '#fcd34d',
    400: '#fbbf24',
    500: '#f59e0b',
    600: '#d97706',
    700: '#b45309',
    800: '#92400e',
    900: '#78350f',
    950: '#451a03',
  },
  
  error: {
    50: '#fef2f2',
    100: '#fee2e2',
    200: '#fecaca',
    300: '#fca5a5',
    400: '#f87171',
    500: '#ef4444',
    600: '#dc2626',
    700: '#b91c1c',
    800: '#991b1b',
    900: '#7f1d1d',
    950: '#450a0a',
  },
  
  // Special Colors
  gradient: {
    primary: ['#8b5cf6', '#7c3aed'],
    secondary: ['#0ea5e9', '#0284c7'],
    success: ['#22c55e', '#16a34a'],
    warning: ['#f59e0b', '#d97706'],
    error: ['#ef4444', '#dc2626'],
  },
};

// Typography
export const typography = {
  fonts: {
    heading: 'System',
    body: 'System',
    mono: 'Courier',
  },
  
  fontSizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
    '6xl': 60,
  },
  
  fontWeights: {
    hairline: '100',
    thin: '200',
    light: '300',
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
    black: '900',
  },
  
  lineHeights: {
    none: 1,
    tight: 1.25,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
    loose: 2,
  },
  
  letterSpacings: {
    tighter: -0.5,
    tight: -0.25,
    normal: 0,
    wide: 0.25,
    wider: 0.5,
    widest: 1,
  },
};

// Spacing
export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  9: 36,
  10: 40,
  11: 44,
  12: 48,
  14: 56,
  16: 64,
  20: 80,
  24: 96,
  28: 112,
  32: 128,
  36: 144,
  40: 160,
  44: 176,
  48: 192,
  52: 208,
  56: 224,
  60: 240,
  64: 256,
  72: 288,
  80: 320,
  96: 384,
};

// Border Radius
export const radii = {
  none: 0,
  sm: 2,
  base: 4,
  md: 6,
  lg: 8,
  xl: 12,
  '2xl': 16,
  '3xl': 24,
  full: 9999,
};

// Shadows
export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  base: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 25,
    elevation: 12,
  },
};

// Light Theme
export const lightTheme = {
  colors: {
    primary: colors.primary[600],
    primaryLight: colors.primary[100],
    primaryDark: colors.primary[800],
    
    secondary: colors.secondary[600],
    secondaryLight: colors.secondary[100],
    secondaryDark: colors.secondary[800],
    
    background: colors.neutral[50],
    surface: '#ffffff',
    surfaceSecondary: colors.neutral[100],
    
    text: colors.neutral[900],
    textSecondary: colors.neutral[600],
    textMuted: colors.neutral[400],
    
    border: colors.neutral[200],
    borderLight: colors.neutral[100],
    
    success: colors.success[600],
    warning: colors.warning[600],
    error: colors.error[600],
    
    overlay: 'rgba(0, 0, 0, 0.5)',
    
    // Card backgrounds
    card: '#ffffff',
    cardSecondary: colors.neutral[50],
    
    // Input colors
    input: '#ffffff',
    inputBorder: colors.neutral[300],
    inputPlaceholder: colors.neutral[400],
    
    // Button colors
    button: colors.primary[600],
    buttonSecondary: colors.neutral[100],
    buttonText: '#ffffff',
    buttonTextSecondary: colors.neutral[700],
  },
  ...typography,
  spacing,
  radii,
  shadows,
};

// Dark Theme
export const darkTheme = {
  colors: {
    primary: colors.primary[400],
    primaryLight: colors.primary[300],
    primaryDark: colors.primary[600],
    
    secondary: colors.secondary[400],
    secondaryLight: colors.secondary[300],
    secondaryDark: colors.secondary[600],
    
    background: colors.neutral[950],
    surface: colors.neutral[900],
    surfaceSecondary: colors.neutral[800],
    
    text: colors.neutral[100],
    textSecondary: colors.neutral[300],
    textMuted: colors.neutral[500],
    
    border: colors.neutral[700],
    borderLight: colors.neutral[800],
    
    success: colors.success[400],
    warning: colors.warning[400],
    error: colors.error[400],
    
    overlay: 'rgba(0, 0, 0, 0.7)',
    
    // Card backgrounds
    card: colors.neutral[900],
    cardSecondary: colors.neutral[800],
    
    // Input colors
    input: colors.neutral[800],
    inputBorder: colors.neutral[600],
    inputPlaceholder: colors.neutral[500],
    
    // Button colors
    button: colors.primary[600],
    buttonSecondary: colors.neutral[800],
    buttonText: '#ffffff',
    buttonTextSecondary: colors.neutral[300],
  },
  ...typography,
  spacing,
  radii,
  shadows,
};

// Theme type
export type Theme = typeof lightTheme;

// Get system theme
export const getSystemTheme = (): 'light' | 'dark' => {
  return Appearance.getColorScheme() || 'light';
};

// Animations
export const animations = {
  duration: {
    fast: 200,
    normal: 300,
    slow: 500,
  },
  
  easing: {
    linear: 'linear',
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
  },
  
  spring: {
    damping: 15,
    stiffness: 150,
    mass: 1,
  },
};

// Breakpoints for responsive design
export const breakpoints = {
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
};

export default {
  light: lightTheme,
  dark: darkTheme,
  colors,
  typography,
  spacing,
  radii,
  shadows,
  animations,
  breakpoints,
};
