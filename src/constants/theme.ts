export const Colors = {
  // Night theme base colors
  night: {
    primary: '#050407',
    secondary: '#0A0B0F',
    accent: '#1A1B23',
    surface: '#12131A',
    overlay: 'rgba(5, 4, 7, 0.9)',
  },
  
  // Glassmorphism colors for night theme
  glass: {
    background: 'rgba(255, 255, 255, 0.05)',
    backgroundDark: 'rgba(10, 11, 15, 0.3)',
    border: 'rgba(255, 255, 255, 0.1)',
    borderDark: 'rgba(255, 255, 255, 0.05)',
    blur: 'rgba(26, 27, 35, 0.4)',
  },
  
  // Primary colors adapted for night theme
  primary: {
    50: '#E8E9FF',
    100: '#C7CAFF',
    200: '#9FA4FF',
    300: '#777EFF',
    400: '#5762FF',
    500: '#3B47FF',
    600: '#2F3BFF',
    700: '#1F2BFF',
    800: '#0F1BFF',
    900: '#0007FF',
  },
  
  // Gradient colors for night theme
  gradients: {
    primary: ['#050407', '#0A0B0F', '#1A1B23'],
    secondary: ['#0A0B0F', '#12131A', '#1F2027'],
    accent: ['#3B47FF', '#5762FF', '#777EFF'],
    surface: ['rgba(5, 4, 7, 0.9)', 'rgba(10, 11, 15, 0.8)', 'rgba(26, 27, 35, 0.7)'],
    glass: ['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.02)'],
    success: ['#00FF88', '#00CC6A'],
    warning: ['#FFB800', '#FF9500'],
    danger: ['#FF4757', '#FF3742'],
    dark: ['#050407', '#0A0B0F'],
    light: ['rgba(255, 255, 255, 0.9)', 'rgba(255, 255, 255, 0.7)'],
  },
  
  // Semantic colors
  semantic: {
    success: '#4CAF50',
    warning: '#FF9800',
    error: '#F44336',
    info: '#2196F3',
  },
  success: {
    main: '#4CAF50',
    light: '#81C784',
    dark: '#388E3C',
  },
  error: {
    main: '#F44336',
    light: '#E57373',
    dark: '#D32F2F',
  },
  
  // Text colors for night theme
  text: {
    primary: '#FFFFFF',
    secondary: 'rgba(255, 255, 255, 0.8)',
    tertiary: 'rgba(255, 255, 255, 0.6)',
    disabled: 'rgba(255, 255, 255, 0.3)',
    inverse: '#FFFFFF',
    accent: '#FFFFFF',
    success: '#00FF88',
    warning: '#FFB800',
    danger: '#FF4757',
  },
  
  // Background colors for night theme
  background: {
    primary: '#050407',
    secondary: '#0A0B0F',
    tertiary: '#12131A',
    surface: '#1A1B23',
    overlay: 'rgba(5, 4, 7, 0.95)',
    glass: 'rgba(26, 27, 35, 0.4)',
    dark: '#050407',
  },
  
  // Category colors
  categories: {
    hotel: '#FF6B6B',
    restaurant: '#4ECDC4',
    fuel: '#45B7D1',
    aviation: '#96CEB4',
    commerce: '#FFEAA7',
    health: '#DDA0DD',
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};

export const Typography = {
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  fontWeight: {
    light: '300' as const,
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.8,
  },
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 16,
  },
};

export const GlassEffect = {
  blur: 20,
  opacity: 0.1,
  borderOpacity: 0.2,
  shadowOpacity: 0.1,
};

export const Animation = {
  duration: {
    fast: 200,
    normal: 300,
    slow: 500,
  },
  easing: {
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
  },
};

export const Layout = {
  window: {
    width: 375, // Default iPhone width
    height: 812, // Default iPhone height
  },
  isSmallDevice: false, // Will be set dynamically
  headerHeight: 60,
  tabBarHeight: 80,
};