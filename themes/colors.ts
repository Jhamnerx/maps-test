/**
 * Colores de la marca Talentus GPS
 * Estos colores se integran con Tailwind CSS para mantener consistencia
 */

export const brandColors = {
  // Color primario de la marca
  primary: {
    50: '#f0f2f9',
    100: '#d9e0f0',
    200: '#b3c1e1',
    300: '#8da2d2',
    400: '#6783c3',
    500: '#060b34', // Color principal
    600: '#050929',
    700: '#04071e',
    800: '#030514',
    900: '#020309',
  },

  // Color secundario
  secondary: {
    50: '#f1f4f9',
    100: '#dde6f0',
    200: '#bbc9e1',
    300: '#99acd2',
    400: '#778fc3',
    500: '#0e2157', // Color secundario principal
    600: '#0b1d4c',
    700: '#091841',
    800: '#071436',
    900: '#05102b',
  },

  // Color de acento
  accent: {
    50: '#f2f5f9',
    100: '#e0e8f0',
    200: '#c1d1e1',
    300: '#a2bad2',
    400: '#83a3c3',
    500: '#122f71', // Color de acento principal
    600: '#0f2965',
    700: '#0d2359',
    800: '#0a1d4d',
    900: '#081741',
  },

  // Color de degradado para login
  loginGradient: {
    50: '#e6f2ff',
    100: '#b3d9ff',
    200: '#80c0ff',
    300: '#4da7ff',
    400: '#1a8eff',
    500: '#0074d9', // Color principal del degradado
    600: '#0066c7',
    700: '#0058b5',
    800: '#004aa3',
    900: '#003c91',
  },

  // Color gris
  gray: {
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#eeeeee',
    300: '#e0e0e0',
    400: '#bdbdbd',
    500: '#898989', // Color gris principal
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },

  // Colores de texto
  text: {
    primary: '#ffffff', // Texto principal (blanco)
    secondary: '#f5f5f5', // Texto secundario
    muted: '#898989', // Texto deshabilitado
    dark: '#212121', // Texto oscuro para fondos claros
  },

  // Colores de estado
  status: {
    success: '#4caf50',
    warning: '#ff9800',
    error: '#f44336',
    info: '#2196f3',
  },

  // Colores de fondo
  background: {
    primary: '#060b34', // Fondo principal
    secondary: '#0e2157', // Fondo secundario
    accent: '#122f71', // Fondo de acento
    light: '#ffffff', // Fondo claro
    dark: '#212121', // Fondo oscuro
  },
};

// Mapeo de colores para usar con className de Tailwind
export const tailwindColorMap = {
  'brand-primary': brandColors.primary[500],
  'brand-primary-50': brandColors.primary[50],
  'brand-primary-100': brandColors.primary[100],
  'brand-primary-200': brandColors.primary[200],
  'brand-primary-300': brandColors.primary[300],
  'brand-primary-400': brandColors.primary[400],
  'brand-primary-500': brandColors.primary[500],
  'brand-primary-600': brandColors.primary[600],
  'brand-primary-700': brandColors.primary[700],
  'brand-primary-800': brandColors.primary[800],
  'brand-primary-900': brandColors.primary[900],

  'brand-secondary': brandColors.secondary[500],
  'brand-secondary-50': brandColors.secondary[50],
  'brand-secondary-100': brandColors.secondary[100],
  'brand-secondary-200': brandColors.secondary[200],
  'brand-secondary-300': brandColors.secondary[300],
  'brand-secondary-400': brandColors.secondary[400],
  'brand-secondary-500': brandColors.secondary[500],
  'brand-secondary-600': brandColors.secondary[600],
  'brand-secondary-700': brandColors.secondary[700],
  'brand-secondary-800': brandColors.secondary[800],
  'brand-secondary-900': brandColors.secondary[900],

  'brand-accent': brandColors.accent[500],
  'brand-accent-50': brandColors.accent[50],
  'brand-accent-100': brandColors.accent[100],
  'brand-accent-200': brandColors.accent[200],
  'brand-accent-300': brandColors.accent[300],
  'brand-accent-400': brandColors.accent[400],
  'brand-accent-500': brandColors.accent[500],
  'brand-accent-600': brandColors.accent[600],
  'brand-accent-700': brandColors.accent[700],
  'brand-accent-800': brandColors.accent[800],
  'brand-accent-900': brandColors.accent[900],

  'brand-login-gradient': brandColors.loginGradient[500],
  'brand-login-gradient-50': brandColors.loginGradient[50],
  'brand-login-gradient-100': brandColors.loginGradient[100],
  'brand-login-gradient-200': brandColors.loginGradient[200],
  'brand-login-gradient-300': brandColors.loginGradient[300],
  'brand-login-gradient-400': brandColors.loginGradient[400],
  'brand-login-gradient-500': brandColors.loginGradient[500],
  'brand-login-gradient-600': brandColors.loginGradient[600],
  'brand-login-gradient-700': brandColors.loginGradient[700],
  'brand-login-gradient-800': brandColors.loginGradient[800],
  'brand-login-gradient-900': brandColors.loginGradient[900],

  'brand-gray': brandColors.gray[500],
  'brand-gray-50': brandColors.gray[50],
  'brand-gray-100': brandColors.gray[100],
  'brand-gray-200': brandColors.gray[200],
  'brand-gray-300': brandColors.gray[300],
  'brand-gray-400': brandColors.gray[400],
  'brand-gray-500': brandColors.gray[500],
  'brand-gray-600': brandColors.gray[600],
  'brand-gray-700': brandColors.gray[700],
  'brand-gray-800': brandColors.gray[800],
  'brand-gray-900': brandColors.gray[900],
};

export default brandColors;
