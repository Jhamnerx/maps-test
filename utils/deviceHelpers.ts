/**
 * Utilidades para manejar estados y colores de dispositivos
 */

import { useTranslation } from 'react-i18next';

export interface DeviceStatusData {
  online: string;
  icon_color?: string;
  icon_colors?: Record<string, string>;
}

export interface DeviceStatusResult {
  status_text: string;
  status_color: string;
  status_text_color: string;
}

/**
 * Obtiene el estado actual del dispositivo basándose en icon_color y icon_colors
 * @param deviceData - Datos del dispositivo con propiedades de estado
 * @returns El estado actual del dispositivo
 */
export const getDeviceStatus = (deviceData: DeviceStatusData): string => {
  // Determinar el estado basándose en icon_color y icon_colors
  if (deviceData.icon_colors && deviceData.icon_color) {
    for (const [status, color] of Object.entries(deviceData.icon_colors)) {
      if (color === deviceData.icon_color) {
        return status;
      }
    }
  }
  // Fallback al estado online si no se encuentra coincidencia
  return deviceData.online;
};

/**
 * Obtiene el estado completo del dispositivo con texto, color de estado y color de texto
 * @param deviceData - Datos del dispositivo con propiedades de estado
 * @param t - Función de traducción de react-i18next
 * @returns Objeto con status_text, status_color y status_text_color
 */
export const getDeviceStatusComplete = (
  deviceData: DeviceStatusData,
  t: (key: string, options?: any) => string
): DeviceStatusResult => {
  let currentStatus = deviceData.online; // Fallback por defecto
  let currentColor = deviceData.icon_color || 'gray';

  // Buscar el estado actual basándose en icon_color y icon_colors
  if (deviceData.icon_colors && deviceData.icon_color) {
    for (const [status, color] of Object.entries(deviceData.icon_colors)) {
      if (color === deviceData.icon_color) {
        currentStatus = status;
        currentColor = color;
        break;
      }
    }
  }

  // Mapeo de colores a códigos hexadecimales
  const colorMap: Record<string, string> = {
    green: '#10b981',
    gray: '#6b7280',
    grey: '#6b7280',
    yellow: '#f59e0b',
    orange: '#f97316',
    black: '#000000',
    white: '#ffffff',
    red: '#ef4444',
    blue: '#3b82f6',
    purple: '#8b5cf6',
    pink: '#ec4899',
  };

  // Obtener el color hexadecimal
  const statusColor = colorMap[currentColor.toLowerCase()] || '#6b7280';

  // Determinar el color del texto basándose en el color de fondo
  const getTextColor = (bgColor: string): string => {
    // Si el fondo es blanco, amarillo claro, usar texto oscuro
    if (['white', 'yellow'].includes(currentColor.toLowerCase())) {
      return '#374151'; // Texto oscuro
    }
    // Para otros colores, usar texto blanco
    return '#ffffff';
  };

  const statusTextColor = getTextColor(statusColor);

  // Traducir el estado
  const statusText = t(`common:status.${currentStatus}`, { defaultValue: currentStatus });

  return {
    status_text: statusText,
    status_color: statusColor,
    status_text_color: statusTextColor,
  };
};

/**
 * Custom hook para obtener el texto traducido del estado del dispositivo
 * @returns Función que traduce el estado del dispositivo
 */
export const useDeviceStatusText = () => {
  const { t } = useTranslation();

  return (status: string): string => {
    return t(`common:status.${status}`, { defaultValue: status });
  };
};

/**
 * Custom hook para obtener el estado completo del dispositivo
 * @returns Función que devuelve el estado completo del dispositivo
 */
export const useDeviceStatusComplete = () => {
  const { t } = useTranslation();

  return (deviceData: DeviceStatusData): DeviceStatusResult => {
    return getDeviceStatusComplete(deviceData, t);
  };
};

/**
 * Obtiene el color hexadecimal basándose en el icon_color del dispositivo
 * @param deviceData - Datos del dispositivo con icon_color
 * @returns Código de color hexadecimal
 */
export const getDeviceStatusColor = (deviceData: DeviceStatusData): string => {
  if (!deviceData.icon_color) return '#060b34';

  const colorMap: Record<string, string> = {
    green: '#10b981',
    gray: '#6b7280',
    grey: '#6b7280',
    yellow: '#f59e0b',
    orange: '#f97316',
    black: '#000000',
    white: '#ffffff',
    red: '#ef4444',
    blue: '#3b82f6',
    purple: '#8b5cf6',
    pink: '#ec4899',
  };
  return colorMap[deviceData.icon_color.toLowerCase()] || '#060b34';
};

/**
 * Convierte grados de rumbo a dirección cardinal
 * @param course - Rumbo en grados (0-360)
 * @returns Dirección cardinal como texto
 */
export const getCardinalDirection = (course: number): string => {
  if (!course && course !== 0) {
    return 'Desconocido';
  }

  // Normalizar el course para asegurar que esté entre 0-360
  const normalizedCourse = ((course % 360) + 360) % 360;

  if (normalizedCourse >= 348.75 || normalizedCourse < 11.25) {
    return '↑ Norte';
  } else if (normalizedCourse >= 11.25 && normalizedCourse < 33.75) {
    return '↗ Norte-Noreste';
  } else if (normalizedCourse >= 33.75 && normalizedCourse < 56.25) {
    return '↗ Noreste';
  } else if (normalizedCourse >= 56.25 && normalizedCourse < 78.75) {
    return '↗ Este-Noreste';
  } else if (normalizedCourse >= 78.75 && normalizedCourse < 101.25) {
    return '→ Este';
  } else if (normalizedCourse >= 101.25 && normalizedCourse < 123.75) {
    return '↘ Este-Sureste';
  } else if (normalizedCourse >= 123.75 && normalizedCourse < 146.25) {
    return '↘ Sureste';
  } else if (normalizedCourse >= 146.25 && normalizedCourse < 168.75) {
    return '↘ Sur-Sureste';
  } else if (normalizedCourse >= 168.75 && normalizedCourse < 191.25) {
    return '↓ Sur';
  } else if (normalizedCourse >= 191.25 && normalizedCourse < 213.75) {
    return '↙ Sur-Suroeste';
  } else if (normalizedCourse >= 213.75 && normalizedCourse < 236.25) {
    return '↙ Suroeste';
  } else if (normalizedCourse >= 236.25 && normalizedCourse < 258.75) {
    return '↙ Oeste-Suroeste';
  } else if (normalizedCourse >= 258.75 && normalizedCourse < 281.25) {
    return '← Oeste';
  } else if (normalizedCourse >= 281.25 && normalizedCourse < 303.75) {
    return '↖ Oeste-Noroeste';
  } else if (normalizedCourse >= 303.75 && normalizedCourse < 326.25) {
    return '↖ Noroeste';
  } else if (normalizedCourse >= 326.25 && normalizedCourse < 348.75) {
    return '↖ Norte-Noroeste';
  }

  return 'Desconocido';
};

/**
 * Convierte una duración en segundos a formato legible (días, horas, minutos, segundos)
 * @param seconds - Duración en segundos
 * @returns Texto formateado como "2d 4h 35min 12s"
 */
export const formatDuration = (seconds: number): string => {
  if (!seconds || seconds <= 0) {
    return '0s';
  }

  const days = Math.floor(seconds / (24 * 60 * 60));
  const hours = Math.floor((seconds % (24 * 60 * 60)) / (60 * 60));
  const minutes = Math.floor((seconds % (60 * 60)) / 60);
  const remainingSeconds = seconds % 60;

  const parts = [];

  if (days > 0) {
    parts.push(`${days}d`);
  }
  if (hours > 0) {
    parts.push(`${hours}h`);
  }
  if (minutes > 0) {
    parts.push(`${minutes}min`);
  }
  if (remainingSeconds > 0 || parts.length === 0) {
    parts.push(`${remainingSeconds}s`);
  }

  // Limitar a máximo 2 partes para mantener legibilidad
  return parts.slice(0, 2).join(' ');
};

/**
 * Calcula el tiempo transcurrido desde la última conexión del dispositivo
 * @param deviceTime - Tiempo del dispositivo en formato DD-MM-YYYY HH:mm:ss
 * @returns Texto formateado con el tiempo transcurrido
 */
export const getTimeAgo = (deviceTime: string): string => {
  try {
    // Parsear la fecha en formato DD-MM-YYYY HH:mm:ss
    const [datePart, timePart] = deviceTime.split(' ');
    const [day, month, year] = datePart.split('-').map(Number);
    const [hour, minute, second] = timePart.split(':').map(Number);

    // Crear objeto Date (month - 1 porque Date usa índices de 0-11 para meses)
    const deviceDate = new Date(year, month - 1, day, hour, minute, second);
    const now = new Date();

    // Calcular diferencia en milisegundos
    const diffMs = now.getTime() - deviceDate.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMinutes < 1) {
      return 'Hace unos segundos';
    } else if (diffMinutes < 60) {
      return `Hace ${diffMinutes} ${diffMinutes === 1 ? 'minuto' : 'minutos'}`;
    } else if (diffHours < 24) {
      return `Hace ${diffHours} ${diffHours === 1 ? 'hora' : 'horas'}`;
    } else {
      return `Hace ${diffDays} ${diffDays === 1 ? 'día' : 'días'}`;
    }
  } catch (error) {
    console.error('Error al calcular tiempo transcurrido:', error);
    return 'Tiempo no disponible';
  }
};

/**
 * Estados de dispositivos disponibles para traducción
 */
export const DEVICE_STATUS_KEYS = {
  MOVING: 'moving',
  STOPPED: 'stopped',
  OFFLINE: 'offline',
  ENGINE: 'engine',
  BLOCKED: 'blocked',
  DISCONNECTED: 'disconnected',
  EXCESSIVE_SPEED: 'excessive_speed',
  ONLINE: 'online',
  ACK: 'ack',
} as const;
