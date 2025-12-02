/**
 * Design System - Centralized style definitions
 * Based on design.html specifications
 */

// Color Palette
export const colors = {
  primary: '#1e88e5',
  primaryDark: '#1565c0',
  secondary: '#64b5f6',
  accent: '#4caf50',
  warning: '#ff9800',
  danger: '#f44336',
  light: '#e3f2fd',
  dark: '#0d47a1',
  
  // Semantic colors
  success: '#4caf50',
  error: '#f44336',
  info: '#1e88e5',
  
  // Neutral colors
  gray50: '#f9fafb',
  gray100: '#f3f4f6',
  gray200: '#e5e7eb',
  gray300: '#d1d5db',
  gray400: '#9ca3af',
  gray500: '#6b7280',
  gray600: '#4b5563',
  gray700: '#374151',
  gray800: '#1f2937',
  gray900: '#111827',
  
  // Chart colors
  chartExcellent: '#4caf50',
  chartGood: '#1e88e5',
  chartPass: '#ff9800',
  chartFail: '#f44336',
};

// Typography
export const typography = {
  fontFamily: "'Inter', system-ui, sans-serif",
  
  // Font sizes
  xs: '0.75rem',    // 12px
  sm: '0.875rem',   // 14px
  base: '1rem',     // 16px
  lg: '1.125rem',   // 18px
  xl: '1.25rem',    // 20px
  '2xl': '1.5rem',  // 24px
  '3xl': '1.875rem', // 30px
  '4xl': '2.25rem', // 36px
};

// Spacing
export const spacing = {
  xs: '0.25rem',   // 4px
  sm: '0.5rem',    // 8px
  md: '1rem',      // 16px
  lg: '1.5rem',    // 24px
  xl: '2rem',      // 32px
  '2xl': '3rem',   // 48px
};

// Border Radius
export const borderRadius = {
  sm: '0.25rem',   // 4px
  md: '0.5rem',    // 8px
  lg: '0.75rem',   // 12px
  xl: '1rem',      // 16px
  full: '9999px',
};

// Shadows
export const shadows = {
  card: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  hover: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
};

// Component Styles
export const components = {
  // Button styles
  button: {
    primary: 'bg-primary text-white rounded-lg px-6 py-2 hover:bg-primary-dark transition-colors',
    secondary: 'bg-white border border-gray-300 text-gray-700 rounded-lg px-6 py-2 hover:bg-gray-50 transition-colors',
    outline: 'bg-white border border-primary text-primary rounded-lg px-4 py-2 hover:bg-blue-50 transition-colors',
    danger: 'bg-danger text-white rounded-lg px-6 py-2 hover:bg-red-600 transition-colors',
  },
  
  // Card styles
  card: {
    base: 'bg-white rounded-lg shadow-card p-6',
    hover: 'bg-white rounded-lg shadow-card p-6 hover:shadow-lg transition-all cursor-pointer',
    bordered: 'bg-white rounded-lg border border-gray-200 p-6',
  },
  
  // Input styles
  input: {
    base: 'w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent',
    error: 'w-full px-4 py-2 border border-danger rounded-lg focus:outline-none focus:ring-2 focus:ring-danger focus:border-transparent',
  },
  
  // Stat card styles
  statCard: {
    container: 'bg-white rounded-lg shadow-card p-6',
    iconWrapper: 'w-12 h-12 rounded-full flex items-center justify-center',
    title: 'text-gray-600 text-sm mt-4',
    value: 'text-2xl font-bold mt-2',
    trend: 'text-sm mt-2 flex items-center',
  },
};

// Layout
export const layout = {
  sidebarWidth: '256px',  // w-64
  headerHeight: '64px',
  mobileNavHeight: '64px',
  contentPadding: {
    mobile: '1rem',       // p-4
    desktop: '1.5rem',    // p-6
  },
};

// Breakpoints (matching Tailwind defaults)
export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
};

// Animation
export const animation = {
  duration: {
    fast: '150ms',
    normal: '300ms',
    slow: '500ms',
  },
  easing: {
    default: 'cubic-bezier(0.4, 0, 0.2, 1)',
    in: 'cubic-bezier(0.4, 0, 1, 1)',
    out: 'cubic-bezier(0, 0, 0.2, 1)',
  },
};

// Chart Configuration
export const chartConfig = {
  colors: {
    excellent: colors.chartExcellent,
    good: colors.chartGood,
    pass: colors.chartPass,
    fail: colors.chartFail,
  },
  height: '320px', // h-80
  animation: {
    duration: 750,
  },
};

export default {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  components,
  layout,
  breakpoints,
  animation,
  chartConfig,
};
