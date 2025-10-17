import { useState, useEffect, useRef, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import {
  deviceService,
  DeviceMetrics,
  LoadDevicesResult,
  UpdateDevicesResult,
} from '../services/deviceService';
import { DeviceGroup, UnifiedDevice } from '../models/Device';
import { envConfig } from '../config';

// ==================== INTERFACES ====================

export interface UseDevicesOptions {
  autoStart?: boolean;
  autoLoad?: boolean;
  pauseOnBackground?: boolean;
  pollingFrequency?: number;
  backgroundFrequency?: number;
}

export interface UseDevicesState {
  isLoading: boolean;
  isUpdating: boolean;
  isPollingActive: boolean;
  isPaused: boolean;
  isInitialized: boolean; // Nuevo: indica si ya se hizo la carga inicial
  error: Error | null;
  lastUpdate: Date | null;
  lastTimestamp: number;
}

export interface UseDevicesReturn {
  // Estado
  state: UseDevicesState;
  devices: UnifiedDevice[];
  deviceGroups: DeviceGroup[];
  metrics: DeviceMetrics;

  // Controles
  loadDevices: () => Promise<void>;
  startPolling: () => void;
  stopPolling: () => void;
  pausePolling: () => void;
  resumePolling: () => void;
  forceUpdate: () => Promise<void>;

  // Nuevo: Merge directo de dispositivos (optimización)
  mergeDevicesDirectly: (updatedDevices: UnifiedDevice[]) => {
    hasChanges: boolean;
    changedDeviceIds: number[];
  };

  // Utilidades
  getDeviceById: (id: number) => UnifiedDevice | null;
  getFilteredDevices: (filters?: {
    online?: string[];
    groupIds?: number[];
    hasAlarms?: boolean;
    isMoving?: boolean;
  }) => UnifiedDevice[];
  getDeviceMetrics: () => DeviceMetrics;
}

// ==================== HOOK PRINCIPAL ====================

export const useDevices = (options: UseDevicesOptions = {}): UseDevicesReturn => {
  const {
    autoStart = true,
    autoLoad = true,
    pauseOnBackground = true,
    pollingFrequency = envConfig.POLLING_FREQUENCY || 5,
    backgroundFrequency = envConfig.POLLING_BACKGROUND_FREQUENCY || 30,
  } = options;

  // Estado
  const [state, setState] = useState<UseDevicesState>({
    isLoading: false,
    isUpdating: false,
    isPollingActive: false,
    isPaused: false,
    isInitialized: false,
    error: null,
    lastUpdate: null,
    lastTimestamp: 0,
  });

  const [devices, setDevices] = useState<UnifiedDevice[]>([]);
  const [deviceGroups, setDeviceGroups] = useState<DeviceGroup[]>([]);
  const [metrics, setMetrics] = useState<DeviceMetrics>({
    total: 0,
    online: 0,
    offline: 0,
    moving: 0,
    stopped: 0,
    withEngine: 0,
    withoutEngine: 0,
    byGroup: {},
    byStatus: {},
    lastUpdate: new Date(),
  });

  // Referencias
  const pollingInterval = useRef<ReturnType<typeof setTimeout> | null>(null);
  const appState = useRef<AppStateStatus>(AppState.currentState);
  const currentFrequency = useRef<number>(pollingFrequency);
  const hasAutoInitialized = useRef<boolean>(false);
  const isPollingActiveRef = useRef<boolean>(false); // Referencia para el estado de polling

  // ==================== MÉTODOS PRINCIPALES ====================

  /**
   * Carga inicial de dispositivos
   */
  const loadDevices = useCallback(async () => {
    console.log('🔍 [useDevices] loadDevices llamado, state.isLoading:', state.isLoading);

    if (state.isLoading) {
      console.log('⚠️ [useDevices] Ya hay una carga en progreso, saltando...');
      return;
    }

    try {
      console.log('🚀 [useDevices] Iniciando proceso de carga...');
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      console.log('📡 [useDevices] Iniciando carga inicial de dispositivos...');

      console.log('🔧 [useDevices] Llamando a deviceService.loadAllDevices()...');
      const result: LoadDevicesResult = await deviceService.loadAllDevices();

      console.log('📊 [useDevices] Resultado de loadAllDevices:', {
        devicesCount: result.devices?.length || 0,
        groupsCount: result.groups?.length || 0,
        hasMetrics: !!result.metrics,
        metricsTotal: result.metrics?.total || 0,
      });

      console.log('💾 [useDevices] Actualizando estado con los datos recibidos...');
      setDevices(result.devices);
      setDeviceGroups(result.groups);
      setMetrics(result.metrics);

      setState((prev) => ({
        ...prev,
        isLoading: false,
        isInitialized: true, // Marcar como inicializado
        lastUpdate: new Date(),
        lastTimestamp: Date.now(),
      }));

      console.log(
        `✅ [useDevices] Carga inicial completada: ${result.devices.length} dispositivos`
      );
    } catch (error) {
      console.error('🚨 [useDevices] Error capturado en loadDevices:', error);
      console.error(
        '🚨 [useDevices] Error stack:',
        error instanceof Error ? error.stack : 'No stack'
      );

      const err = error instanceof Error ? error : new Error('Error cargando dispositivos');
      setState((prev) => ({ ...prev, isLoading: false, error: err }));
      console.error('❌ [useDevices] Error en carga inicial:', err);
    }
  }, [state.isLoading]);

  /**
   * Obtiene actualizaciones de dispositivos
   */
  const updateDevices = useCallback(async () => {
    if (state.isUpdating || !isPollingActiveRef.current || state.isPaused) {
      console.log(
        `⏸️ [useDevices] Saltando actualización: isUpdating=${state.isUpdating}, isPollingActive=${isPollingActiveRef.current}, isPaused=${state.isPaused}`
      );
      return;
    }

    // Si no está inicializado, hacer carga inicial primero
    if (!state.isInitialized) {
      console.log('🔄 [useDevices] No inicializado, ejecutando carga inicial...');
      await loadDevices();
      return;
    }

    try {
      setState((prev) => ({ ...prev, isUpdating: true, error: null }));

      console.log('🔄 [useDevices] Consultando actualizaciones incrementales...');
      const result: UpdateDevicesResult = await deviceService.getDeviceUpdates();

      if (result.success && result.updatedDevices.length > 0) {
        // Actualizar estado con todos los dispositivos actuales
        const allDevices = deviceService.getAllDevices();
        setDevices(allDevices);
        setMetrics(deviceService.getMetrics());

        setState((prev) => ({
          ...prev,
          lastUpdate: new Date(),
          lastTimestamp: result.timestamp,
        }));

        console.log(
          `📊 [useDevices] Actualizaciones aplicadas: ${result.updatedDevices.length} dispositivos modificados`
        );
      } else {
        console.log('📊 [useDevices] Sin actualizaciones disponibles');
      }

      setState((prev) => ({ ...prev, isUpdating: false }));
    } catch (error) {
      const err = error instanceof Error ? error : new Error('Error actualizando dispositivos');
      setState((prev) => ({ ...prev, isUpdating: false, error: err }));
      console.error('❌ [useDevices] Error en actualización incremental:', err);
    }
  }, [state.isUpdating, state.isPaused, state.isInitialized, loadDevices]);

  /**
   * Inicia el polling
   */
  const startPolling = useCallback(() => {
    console.log(`🚀 [useDevices] Iniciando polling: ${currentFrequency.current}s`);
    console.log(
      `📊 [useDevices] Estado antes de iniciar: isPollingActive=${isPollingActiveRef.current}, isInitialized=${state.isInitialized}`
    );

    if (isPollingActiveRef.current) {
      console.log('⚠️ [useDevices] Polling ya está activo, ignorando...');
      return;
    }

    console.log('✅ [useDevices] Estableciendo estado isPollingActive = true');
    setState((prev) => ({ ...prev, isPollingActive: true, isPaused: false }));
    isPollingActiveRef.current = true; // Actualizar la referencia también

    pollingInterval.current = setInterval(() => {
      console.log('🔄 [useDevices] Ejecutando intervalo de polling...');
      updateDevices();
    }, currentFrequency.current * 1000);

    console.log('✅ [useDevices] Polling iniciado correctamente');
  }, [state.isInitialized, updateDevices]);

  /**
   * Detiene el polling
   */
  const stopPolling = useCallback(() => {
    console.log('⏹️ [useDevices] Deteniendo polling');
    console.trace('📍 [useDevices] Stack trace de stopPolling');

    setState((prev) => ({ ...prev, isPollingActive: false, isPaused: false }));
    isPollingActiveRef.current = false; // Actualizar la referencia también

    if (pollingInterval.current) {
      clearInterval(pollingInterval.current);
      pollingInterval.current = null;
      console.log('✅ [useDevices] Interval de polling limpiado');
    } else {
      console.log('⚠️ [useDevices] No había interval activo para limpiar');
    }
  }, []); /**
   * Pausa el polling
   */
  const pausePolling = useCallback(() => {
    console.log('⏸️ [useDevices] Pausando polling');
    setState((prev) => ({ ...prev, isPaused: true }));
  }, []);

  /**
   * Reanuda el polling
   */
  const resumePolling = useCallback(() => {
    console.log('▶️ [useDevices] Reanudando polling');
    setState((prev) => ({ ...prev, isPaused: false }));
  }, []);

  /**
   * Fuerza una actualización inmediata
   */
  const forceUpdate = useCallback(async () => {
    console.log('🔄 [useDevices] Forzando actualización inmediata');
    await updateDevices();
  }, [updateDevices]);

  // ==================== MÉTODOS DE UTILIDAD ====================

  /**
   * Obtiene un dispositivo por ID
   */
  const getDeviceById = useCallback((id: number): UnifiedDevice | null => {
    return deviceService.getDeviceById(id) || null;
  }, []);

  /**
   * Obtiene dispositivos filtrados
   */
  const getFilteredDevices = useCallback(
    (
      filters: {
        online?: string[];
        groupIds?: number[];
        hasAlarms?: boolean;
        isMoving?: boolean;
      } = {}
    ): UnifiedDevice[] => {
      // Convertir filtros del formato antiguo al nuevo
      const newFilters: any = {};

      if (filters.groupIds && filters.groupIds.length > 0) {
        newFilters.groupId = filters.groupIds[0]; // Tomar el primer grupo
      }

      if (filters.isMoving !== undefined) {
        newFilters.status = filters.isMoving ? 'moving' : 'stopped';
      }

      return deviceService.getFilteredDevices(newFilters);
    },
    []
  );

  /**
   * Obtiene métricas actuales
   */
  const getDeviceMetrics = useCallback((): DeviceMetrics => {
    return deviceService.getMetrics();
  }, []);

  // ==================== EFECTOS ====================

  /**
   * Maneja cambios de estado de la aplicación
   */
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      console.log('📱 [useDevices] Estado de app:', appState.current, '->', nextAppState);

      if (pauseOnBackground && state.isPollingActive) {
        if (appState.current === 'active' && nextAppState.match(/inactive|background/)) {
          // Pausar o reducir frecuencia en background
          if (backgroundFrequency > pollingFrequency) {
            console.log(
              `🔄 [useDevices] Cambiando frecuencia a background: ${backgroundFrequency}s`
            );
            currentFrequency.current = backgroundFrequency;

            // Reiniciar interval con nueva frecuencia
            if (pollingInterval.current) {
              clearInterval(pollingInterval.current);
              pollingInterval.current = setInterval(() => {
                updateDevices();
              }, currentFrequency.current * 1000);
            }
          } else {
            pausePolling();
          }
        } else if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
          // Restaurar frecuencia normal
          if (currentFrequency.current !== pollingFrequency) {
            console.log(`🔄 [useDevices] Restaurando frecuencia normal: ${pollingFrequency}s`);
            currentFrequency.current = pollingFrequency;

            // Reiniciar interval con frecuencia normal
            if (pollingInterval.current) {
              clearInterval(pollingInterval.current);
              pollingInterval.current = setInterval(() => {
                updateDevices();
              }, currentFrequency.current * 1000);
            }
          } else if (state.isPaused) {
            resumePolling();
          }
        }
      }

      appState.current = nextAppState;
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription?.remove();
  }, [
    pauseOnBackground,
    state.isPollingActive,
    state.isPaused,
    pollingFrequency,
    backgroundFrequency,
    updateDevices,
    pausePolling,
    resumePolling,
  ]);

  /**
   * Auto-inicio del servicio - Solo se ejecuta una vez al montar
   */
  useEffect(() => {
    const initializeService = async () => {
      if (hasAutoInitialized.current) {
        return; // Ya se ejecutó la inicialización automática
      }

      hasAutoInitialized.current = true;

      if (autoLoad && !state.isInitialized) {
        console.log('🔥 [useDevices] Ejecutando carga inicial automática...');
        await loadDevices();
      }

      if (autoStart) {
        console.log('🔥 [useDevices] Iniciando polling automático...');
        startPolling();
      }
    };

    initializeService();

    // Cleanup al desmontar
    return () => {
      stopPolling();
    };
  }, [autoLoad, autoStart, state.isInitialized, loadDevices, startPolling, stopPolling]);

  /**
   * Merge directo de dispositivos sin hacer petición HTTP
   * Replica la funcionalidad de GPSWox device.update()
   */
  const mergeDevicesDirectly = useCallback((newDevices: UnifiedDevice[]) => {
    try {
      console.log('🔄 [useDevices] Merge directo de dispositivos:', newDevices.length);

      const result = deviceService.updateDevicesInMemory(newDevices);

      if (result.hasChanges) {
        // Obtener los dispositivos actualizados desde el servicio
        const updatedDevices = deviceService.getAllDevices();
        const updatedGroups = deviceService.getAllGroups();
        const updatedMetrics = deviceService.getMetrics();

        // CRÍTICO: Actualizar el estado de React para que el mapa se re-renderize
        setDevices(updatedDevices);
        setDeviceGroups(updatedGroups);
        setMetrics(updatedMetrics);

        // Actualizar timestamp para forzar re-render
        setState((prev) => ({
          ...prev,
          lastUpdate: new Date(),
        }));

        console.log(
          '✅ [useDevices] Merge completado, dispositivos actualizados:',
          result.changedDeviceIds.length
        );
        console.log('📝 [useDevices] IDs actualizados:', result.changedDeviceIds);
        console.log(
          '🗺️ [useDevices] Estado React actualizado con',
          updatedDevices.length,
          'dispositivos'
        );
      } else {
        console.log('ℹ️ [useDevices] No hay cambios en los dispositivos');
      }

      return result;
    } catch (error) {
      console.error('❌ [useDevices] Error en merge directo:', error);
      throw error;
    }
  }, []);

  // ==================== RETORNO ====================

  return {
    // Estado
    state,
    devices,
    deviceGroups,
    metrics,

    // Controles
    loadDevices,
    startPolling,
    stopPolling,
    pausePolling,
    resumePolling,
    forceUpdate,

    // Optimización
    mergeDevicesDirectly,

    // Utilidades
    getDeviceById,
    getFilteredDevices,
    getDeviceMetrics,
  };
};

export default useDevices;
