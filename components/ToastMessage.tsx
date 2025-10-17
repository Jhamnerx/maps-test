import Toast, { ToastOptions } from 'react-native-root-toast';

export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'notify' | 'question';

const typeStyles: Record<ToastType, { bg: string; color: string }> = {
  success: { bg: '#059669', color: '#fff' }, // verde
  error: { bg: '#dc2626', color: '#fff' }, // rojo
  warning: { bg: '#f59e42', color: '#fff' }, // naranja
  info: { bg: '#2563eb', color: '#fff' }, // azul
  notify: { bg: '#64748b', color: '#fff' }, // gris
  question: { bg: '#a21caf', color: '#fff' }, // morado
};

export interface ShowToastProps {
  message: string;
  type?: ToastType;
  position?: number;
  duration?: number;
  options?: Partial<ToastOptions>;
}

export function showToast({
  message,
  type = 'info',
  position = Toast.positions.BOTTOM,
  duration = Toast.durations.SHORT,
  options = {},
}: ShowToastProps) {
  const style = typeStyles[type] || typeStyles.info;
  Toast.show(message, {
    duration,
    position,
    shadow: options.shadow ?? true,
    animation: options.animation ?? true,
    hideOnPress: options.hideOnPress ?? true,
    delay: options.delay ?? 0,
    opacity: options.opacity ?? 0.95,
    backgroundColor: style.bg,
    textColor: style.color,
    ...options,
  });
}
