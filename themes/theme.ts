import { brandColors } from './colors';

/**
 * Tema principal de la aplicación Talentus GPS
 * Define estilos consistentes para componentes comunes
 */

// Tipos para los componentes del tema
export type ThemeComponent = keyof typeof theme.components;
export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'outline' | 'text';
export type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'neutral';
export type ComponentVariant = string;

export const theme = {
  colors: brandColors,

  // Estilos para componentes comunes
  components: {
    // AppBar/Header
    appBar: {
      container: 'bg-brand-primary shadow-lg',
      title: 'text-brand-text-primary text-lg font-bold',
      subtitle: 'text-brand-text-secondary text-sm',
    },

    // Botones
    button: {
      primary: 'bg-brand-primary hover:bg-brand-primary-600 active:bg-brand-primary-700',
      secondary: 'bg-brand-secondary hover:bg-brand-secondary-600 active:bg-brand-secondary-700',
      accent: 'bg-brand-accent hover:bg-brand-accent-600 active:bg-brand-accent-700',
      outline: 'border-brand-primary border-2 bg-transparent',
      text: 'bg-transparent',
      textColor: {
        primary: 'text-brand-text-primary',
        secondary: 'text-brand-text-primary',
        accent: 'text-brand-text-primary',
        outline: 'text-brand-primary',
        text: 'text-brand-primary',
      },
    },

    // Cards
    card: {
      container: 'bg-white rounded-xl shadow-md border border-brand-gray-200',
      header: 'bg-brand-primary-50 px-4 py-3 rounded-t-xl',
      body: 'p-4',
      footer: 'px-4 py-3 bg-brand-gray-50 rounded-b-xl',
    },

    // Inputs
    input: {
      container: 'mb-4',
      label: 'text-brand-text-dark font-medium mb-2',
      field: 'border border-brand-gray-300 rounded-lg px-3 py-2 bg-white text-brand-text-dark',
      fieldFocused: 'border-brand-primary shadow-sm',
      error: 'border-red-500',
      errorText: 'text-red-500 text-sm mt-1',
    },

    // Modal
    modal: {
      backdrop: 'bg-black bg-opacity-50',
      container: 'bg-white rounded-2xl shadow-xl',
      header: 'px-6 py-4 border-b border-brand-gray-200',
      body: 'px-6 py-4',
      footer: 'px-6 py-4 border-t border-brand-gray-200',
    },

    // Lista/Menu Items
    listItem: {
      container: 'bg-white border-b border-brand-gray-100 px-4 py-3',
      containerActive: 'bg-brand-primary-50',
      title: 'text-brand-text-dark font-medium',
      subtitle: 'text-brand-gray-600 text-sm',
      icon: 'text-brand-primary',
    },

    // Status/Badge
    badge: {
      success: 'bg-green-100 text-green-800 border border-green-200',
      warning: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
      error: 'bg-red-100 text-red-800 border border-red-200',
      info: 'bg-blue-100 text-blue-800 border border-blue-200',
      neutral: 'bg-brand-gray-100 text-brand-gray-800 border border-brand-gray-200',
    },

    // Screen/Layout
    screen: {
      background: 'bg-brand-gray-50',
      backgroundDark: 'bg-brand-primary',
      container: 'flex-1',
      content: 'px-4 py-6',
      safeArea: 'flex-1',
    },
  },

  // Gradientes comunes
  gradients: {
    primary: ['#060b34', '#0e2157'],
    secondary: ['#0e2157', '#122f71'],
    accent: ['#122f71', '#060b34'],
    login: ['#060b34', '#0e2157', '#0074d9'], // Gradiente para login
  },

  // Sombras
  shadows: {
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg',
    xl: 'shadow-xl',
  },

  // Spacing
  spacing: {
    xs: 'p-1',
    sm: 'p-2',
    md: 'p-4',
    lg: 'p-6',
    xl: 'p-8',
  },

  // Border radius
  borderRadius: {
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    full: 'rounded-full',
  },
};

// Helper functions para aplicar estilos de tema
export const getThemeColor = (colorPath: string) => {
  const path = colorPath.split('.');
  let color: any = brandColors;

  for (const key of path) {
    if (color[key]) {
      color = color[key];
    } else {
      return '#000000'; // fallback color
    }
  }

  return color;
};

export const getComponentStyle = (
  component: ThemeComponent,
  variant: ComponentVariant = 'primary'
) => {
  const componentStyles = theme.components[component];
  if (typeof componentStyles === 'object' && componentStyles !== null) {
    return (componentStyles as any)[variant] || '';
  }
  return '';
};

// Helper específico para botones con tipado estricto
export const getButtonStyle = (variant: ButtonVariant = 'primary') => {
  return theme.components.button[variant] || '';
};

// Helper específico para badges con tipado estricto
export const getBadgeStyle = (variant: BadgeVariant = 'neutral') => {
  return theme.components.badge[variant] || '';
};

export default theme;
