/**
 * Utilidades para formateo de fechas en la aplicación Talentus GPS
 */

/**
 * Valida si una cadena es una fecha válida o un estado de texto
 * @param dateString - La cadena a validar
 * @returns true si es una fecha válida, false si es texto de estado
 */
export const isValidDateString = (dateString: string): boolean => {
  if (!dateString || typeof dateString !== 'string') {
    return false;
  }

  // Verificar si contiene texto de estado conocido
  const statusTexts = ['desactivado', 'disabled', 'inactivo', 'inactive', 'sin datos', 'no data'];
  const lowerCaseString = dateString.toLowerCase().trim();

  if (statusTexts.some((status) => lowerCaseString.includes(status))) {
    return false;
  }

  // Verificar si tiene formato de fecha básico (contiene números y separadores)
  const datePattern = /\d{1,2}[-\/]\d{1,2}[-\/]\d{4}/;
  return datePattern.test(dateString);
};

/**
 * Obtiene el texto de estado cuando el tiempo contiene texto en lugar de fecha
 * @param timeString - La cadena de tiempo que puede contener estado
 * @returns Texto de estado traducido
 */
export const getTimeStatusText = (timeString: string): string => {
  if (!timeString) return 'Estado desconocido';

  const lowerCaseString = timeString.toLowerCase().trim();

  if (lowerCaseString.includes('desactivado')) {
    return 'Desactivado';
  } else if (lowerCaseString.includes('disabled')) {
    return 'Desactivado';
  } else if (lowerCaseString.includes('inactivo') || lowerCaseString.includes('inactive')) {
    return 'Inactivo';
  } else if (lowerCaseString.includes('sin datos') || lowerCaseString.includes('no data')) {
    return 'Sin datos';
  }

  return timeString; // Retorna el texto original si no coincide con ningún patrón
};

/**
 * Formatea una fecha desde string con detección automática de formato
 * Soporta formatos:
 * - "10-08-2025 02:41:46 PM" (con AM/PM)
 * - "10-08-2025 14:41:46" (formato 24 horas)
 */
export const parseCustomDate = (dateString: string): Date => {
  if (!isValidDateString(dateString)) {
    throw new Error('Invalid date string');
  }

  // Detectar si el formato incluye AM/PM
  if (dateString.includes('AM') || dateString.includes('PM')) {
    // Formato: "10-08-2025 02:41:46 PM"
    const [datePart, timePart, ampm] = dateString.split(' ');
    const [day, month, year] = datePart.split('-');
    const [hour, minute, second] = timePart.split(':');

    let hour24 = parseInt(hour);
    if (ampm === 'PM' && hour24 !== 12) {
      hour24 += 12;
    } else if (ampm === 'AM' && hour24 === 12) {
      hour24 = 0;
    }

    return new Date(
      parseInt(year),
      parseInt(month) - 1,
      parseInt(day),
      hour24,
      parseInt(minute),
      parseInt(second)
    );
  } else {
    // Formato: "10-08-2025 14:41:46"
    const [datePart, timePart] = dateString.split(' ');
    const [day, month, year] = datePart.split('-');
    const [hour, minute, second] = timePart.split(':');

    return new Date(
      parseInt(year),
      parseInt(month) - 1,
      parseInt(day),
      parseInt(hour),
      parseInt(minute),
      parseInt(second)
    );
  }
};

/**
 * Formatea una fecha para mostrar solo la fecha en formato español
 */
export const formatDate = (dateString: string): string => {
  if (!isValidDateString(dateString)) {
    return getTimeStatusText(dateString);
  }

  try {
    const date = parseCustomDate(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return getTimeStatusText(dateString);
  }
};

/**
 * Formatea una fecha para mostrar solo la hora en formato español
 */
export const formatTime = (dateString: string): string => {
  if (!isValidDateString(dateString)) {
    return getTimeStatusText(dateString);
  }

  try {
    const date = parseCustomDate(dateString);
    return date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return getTimeStatusText(dateString);
  }
};

/**
 * Formatea una fecha completa con día de la semana, fecha y hora
 */
export const formatFullDate = (dateString: string): string => {
  if (!isValidDateString(dateString)) {
    return getTimeStatusText(dateString);
  }

  try {
    const date = parseCustomDate(dateString);
    return date.toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return getTimeStatusText(dateString);
  }
};

/**
 * Formatea una fecha para mostrar fecha y hora en formato corto
 */
export const formatDateTime = (dateString: string): string => {
  if (!isValidDateString(dateString)) {
    return getTimeStatusText(dateString);
  }

  try {
    const date = parseCustomDate(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return getTimeStatusText(dateString);
  }
};

/**
 * Obtiene la fecha relativa (ej: "hace 2 horas", "ayer", etc.)
 */
export const getRelativeTime = (dateString: string): string => {
  if (!isValidDateString(dateString)) {
    return getTimeStatusText(dateString);
  }

  try {
    const date = parseCustomDate(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();

    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMinutes < 1) {
      return 'Hace unos segundos';
    } else if (diffMinutes < 60) {
      return `Hace ${diffMinutes} minuto${diffMinutes > 1 ? 's' : ''}`;
    } else if (diffHours < 24) {
      return `Hace ${diffHours} hora${diffHours > 1 ? 's' : ''}`;
    } else if (diffDays === 1) {
      return 'Ayer';
    } else if (diffDays < 7) {
      return `Hace ${diffDays} días`;
    } else {
      return formatDate(dateString);
    }
  } catch {
    return getTimeStatusText(dateString);
  }
};
