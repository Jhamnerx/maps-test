import { ErrorUtils } from 'react-native';

/**
 * Configura un manejador global de errores para suprimir
 * errores conocidos que no afectan la funcionalidad
 */
export const setupErrorHandler = () => {
  const defaultHandler = ErrorUtils.getGlobalHandler();

  ErrorUtils.setGlobalHandler((error, isFatal) => {
    // Lista de errores a suprimir
    const suppressedErrors = ['Unable to activate keep awake', 'keep awake', 'WAKE_LOCK'];

    // Verificar si es un error a suprimir
    const errorMessage = error.message || error.toString();
    const shouldSuppress = suppressedErrors.some((pattern) =>
      errorMessage.toLowerCase().includes(pattern.toLowerCase())
    );

    if (shouldSuppress) {
      console.warn('⚠️ [ErrorHandler] Error suprimido:', errorMessage);
      return;
    }

    // Pasar otros errores al handler por defecto
    if (defaultHandler) {
      defaultHandler(error, isFatal);
    } else {
      console.error('❌ [ErrorHandler] Error no manejado:', error);
    }
  });

  console.log('✅ [ErrorHandler] Manejador de errores configurado');
};

/**
 * Wrapper para Promise.reject que maneja errores conocidos
 */
export const safePromiseReject = (error: any) => {
  const suppressedPatterns = ['keep awake', 'wake_lock'];

  const errorMessage = error?.message || error?.toString() || '';
  const shouldSuppress = suppressedPatterns.some((pattern) =>
    errorMessage.toLowerCase().includes(pattern.toLowerCase())
  );

  if (shouldSuppress) {
    console.warn('⚠️ [SafePromise] Promise reject suprimido:', errorMessage);
    return Promise.resolve(); // Convertir a resolve para evitar errores
  }

  return Promise.reject(error);
};
