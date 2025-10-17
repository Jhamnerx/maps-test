import { useRef, useEffect, useCallback } from 'react';
import { pollingService, PollingConfig, PollingCallbacks } from '../services/pollingService';
import { UnifiedDevice } from '../models/Device';

export interface UsePollingConfig {
  autoStart?: boolean;
  pollingConfig?: Partial<PollingConfig>;
  onDeviceUpdate?: (devices: UnifiedDevice[]) => void;
  onError?: (error: Error) => void;
  enableLogs?: boolean;
}

export interface UsePollingReturn {
  isActive: boolean;
  isPaused: boolean;
  isLoading: boolean;
  start: () => void;
  stop: () => void;
  pause: () => void;
  resume: () => void;
  forceUpdate: () => Promise<boolean>;
  updateConfig: (config: Partial<PollingConfig>) => void;
  getMetrics: () => any;
}

export function usePolling(config: UsePollingConfig = {}): UsePollingReturn {
  const {
    autoStart = false,
    pollingConfig = {},
    onDeviceUpdate,
    onError,
    enableLogs = false,
  } = config;

  const onDeviceUpdateRef = useRef(onDeviceUpdate);
  const onErrorRef = useRef(onError);
  const isActiveRef = useRef(false);
  const isPausedRef = useRef(false);
  const isLoadingRef = useRef(false);

  // Referencias estables para evitar re-configuraciones constantes
  const configRef = useRef<Partial<PollingConfig>>(pollingConfig);
  const isInitializedRef = useRef(false);
  const enableLogsRef = useRef(enableLogs);

  // Actualizar referencias sin causar re-renders
  useEffect(() => {
    configRef.current = pollingConfig;
    enableLogsRef.current = enableLogs;
  }, [pollingConfig, enableLogs]);

  useEffect(() => {
    onDeviceUpdateRef.current = onDeviceUpdate;
    onErrorRef.current = onError;
  }, [onDeviceUpdate, onError]);

  // Solo configurar una vez al montar, no en cada cambio de configuración
  useEffect(() => {
    if (isInitializedRef.current) return;

    const defaultConfig = {
      checkFrequency: 10,
      offlineTimeout: 60,
      maxRetries: 3,
      retryDelay: 1000,
      ...configRef.current,
    };

    pollingService.configure(defaultConfig);

    const callbacks: PollingCallbacks = {
      onDevicesUpdated: (devices) => {
        if (enableLogsRef.current) {
          console.log(`🔔 [usePolling] Dispositivos actualizados: ${devices.length}`);
        }
        onDeviceUpdateRef.current?.(devices);
      },
      onError: (error) => {
        if (enableLogsRef.current) {
          console.error('❌ [usePolling] Error:', error);
        }
        onErrorRef.current?.(error);
      },
      onStateChange: (state) => {
        const wasActive = isActiveRef.current;
        const wasPaused = isPausedRef.current;

        isActiveRef.current = state.isActive;
        isPausedRef.current = state.isPaused;
        isLoadingRef.current = state.isLoading;

        // Solo loggear cambios importantes de estado, no cada cambio de loading
        if (enableLogsRef.current) {
          const activeChanged = wasActive !== state.isActive;
          const pausedChanged = wasPaused !== state.isPaused;

          if (activeChanged || pausedChanged) {
            console.log('📊 [usePolling] Estado cambió:', {
              isActive: state.isActive,
              isPaused: state.isPaused,
              isLoading: state.isLoading,
            });
          }
        }
      },
      onTimestampUpdate: (timestamp) => {
        if (enableLogsRef.current) {
          console.log('⏰ [usePolling] Timestamp actualizado:', timestamp);
        }
      },
    };

    pollingService.setCallbacks(callbacks);
    isInitializedRef.current = true;

    if (enableLogsRef.current) {
      console.log('🔧 [usePolling] Configuración completada');
    }

    // Solo hacer cleanup al desmontar el componente
    return () => {
      if (enableLogsRef.current) {
        console.log('🧹 [usePolling] Limpiando al desmontar...');
      }
      pollingService.stop();
      isInitializedRef.current = false;
    };
  }, []); // Array vacío - solo ejecutar al montar/desmontar

  // Auto-start separado y estable
  useEffect(() => {
    if (autoStart && isInitializedRef.current) {
      if (enableLogsRef.current) {
        console.log('🔥 [usePolling] Auto-iniciando polling...');
      }
      pollingService.start();
    }
  }, [autoStart]);

  const start = useCallback(() => {
    if (enableLogsRef.current) {
      console.log('🚀 [usePolling] Iniciando polling...');
    }
    pollingService.start();
  }, []);

  const stop = useCallback(() => {
    if (enableLogsRef.current) {
      console.log('🛑 [usePolling] Deteniendo polling...');
    }
    pollingService.stop();
  }, []);

  const pause = useCallback(() => {
    if (enableLogsRef.current) {
      console.log('⏸️ [usePolling] Pausando polling...');
    }
    pollingService.pause();
  }, []);

  const resume = useCallback(() => {
    if (enableLogsRef.current) {
      console.log('▶️ [usePolling] Reanudando polling...');
    }
    pollingService.resume();
  }, []);

  const forceUpdate = useCallback(async (): Promise<boolean> => {
    if (enableLogsRef.current) {
      console.log('🔄 [usePolling] Forzando actualización...');
    }
    return pollingService.forceUpdate();
  }, []);

  const updateConfig = useCallback((newConfig: Partial<PollingConfig>) => {
    if (enableLogsRef.current) {
      console.log('🔧 [usePolling] Actualizando configuración:', newConfig);
    }
    pollingService.configure(newConfig);
  }, []);

  const getMetrics = useCallback(() => {
    return pollingService.getMetrics();
  }, []);

  return {
    isActive: isActiveRef.current,
    isPaused: isPausedRef.current,
    isLoading: isLoadingRef.current,
    start,
    stop,
    pause,
    resume,
    forceUpdate,
    updateConfig,
    getMetrics,
  };
}

export default usePolling;
