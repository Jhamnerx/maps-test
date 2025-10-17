import React, { createContext, useContext, useRef } from 'react';
import { useDevices, UseDevicesOptions, UseDevicesReturn } from '../hooks/useDevices';

// ==================== INTERFACES ====================

export interface DevicesContextValue extends UseDevicesReturn {
  // Métodos adicionales para control de polling por pantalla
  enablePollingForScreen: (screenName: string) => void;
  disablePollingForScreen: (screenName: string) => void;
  isPollingEnabledForScreen: (screenName: string) => boolean;
  getActiveScreens: () => string[];
}

// ==================== CONTEXTO ====================

const DevicesContext = createContext<DevicesContextValue | null>(null);

// ==================== PROVIDER ====================

interface DevicesProviderProps {
  children: React.ReactNode;
  options?: UseDevicesOptions;
}

export function DevicesProvider({ children, options = {} }: DevicesProviderProps) {
  // Estado para controlar qué pantallas tienen polling activo
  const activeScreens = useRef<Set<string>>(new Set());

  // Configuración por defecto para el contexto global
  const defaultOptions: UseDevicesOptions = {
    autoStart: false, // No auto-start, se controlará por pantallas
    autoLoad: true, // Sí cargar datos iniciales
    pauseOnBackground: true,
    pollingFrequency: 10, // 10 segundos como en el mapa
    backgroundFrequency: 30,
    ...options,
  };

  // Hook principal de dispositivos
  const devicesHook = useDevices(defaultOptions);

  // ==================== MÉTODOS DE CONTROL DE POLLING ====================

  const enablePollingForScreen = (screenName: string) => {
    console.log(`🟢 [DevicesContext] Habilitando polling para pantalla: ${screenName}`);

    const wasEmpty = activeScreens.current.size === 0;
    activeScreens.current.add(screenName);

    console.log(
      `📊 [DevicesContext] Pantallas activas: [${Array.from(activeScreens.current).join(', ')}]`
    );

    // Si es la primera pantalla en solicitar polling, iniciarlo
    if (wasEmpty && !devicesHook.state.isPollingActive) {
      console.log('🚀 [DevicesContext] Iniciando polling (primera pantalla activa)');
      devicesHook.startPolling();
    }
  };

  const disablePollingForScreen = (screenName: string) => {
    console.log(`🔴 [DevicesContext] Deshabilitando polling para pantalla: ${screenName}`);

    activeScreens.current.delete(screenName);

    console.log(
      `📊 [DevicesContext] Pantallas activas: [${Array.from(activeScreens.current).join(', ')}]`
    );

    // Si no quedan pantallas activas, detener polling
    if (activeScreens.current.size === 0 && devicesHook.state.isPollingActive) {
      console.log('⏹️ [DevicesContext] Deteniendo polling (no hay pantallas activas)');
      devicesHook.stopPolling();
    }
  };

  const isPollingEnabledForScreen = (screenName: string): boolean => {
    return activeScreens.current.has(screenName);
  };

  const getActiveScreens = (): string[] => {
    return Array.from(activeScreens.current);
  };

  // ==================== VALOR DEL CONTEXTO ====================

  const contextValue: DevicesContextValue = {
    ...devicesHook,
    enablePollingForScreen,
    disablePollingForScreen,
    isPollingEnabledForScreen,
    getActiveScreens,
  };

  return <DevicesContext.Provider value={contextValue}>{children}</DevicesContext.Provider>;
}

// ==================== HOOK PERSONALIZADO ====================

export function useDevicesContext(): DevicesContextValue {
  const context = useContext(DevicesContext);

  if (!context) {
    throw new Error('useDevicesContext debe ser usado dentro de un DevicesProvider');
  }

  return context;
}

// ==================== HOOK CON POLLING AUTOMÁTICO ====================

/**
 * Hook que automáticamente habilita/deshabilita polling para una pantalla específica
 * @param screenName Nombre único de la pantalla
 * @param enabled Si el polling debe estar activo para esta pantalla
 */
export function useDevicesWithPolling(screenName: string, enabled: boolean = true) {
  const context = useDevicesContext();

  // Usar useRef para obtener referencias estables a las funciones
  const enableRef = useRef(context.enablePollingForScreen);
  const disableRef = useRef(context.disablePollingForScreen);

  // Actualizar las referencias cuando cambien las funciones
  enableRef.current = context.enablePollingForScreen;
  disableRef.current = context.disablePollingForScreen;

  React.useEffect(() => {
    if (enabled) {
      enableRef.current(screenName);

      // Cleanup al desmontar o deshabilitar
      return () => {
        disableRef.current(screenName);
      };
    }
  }, [screenName, enabled]);

  return context;
}

export default DevicesContext;
