import { useState, useEffect, useCallback } from 'react';
import { Geofence } from '../models/Geofence';
import { geofenceService } from '../services/geofenceService';

interface UseGeofencesResult {
  geofences: Geofence[];
  isLoading: boolean;
  error: string | null;
  refreshGeofences: () => Promise<void>;
  toggleGeofenceActive: (geofenceId: number, active: boolean) => Promise<boolean>;
}

export function useGeofences(): UseGeofencesResult {
  const [geofences, setGeofences] = useState<Geofence[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadGeofences = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      console.log('🌐 [useGeofences] Cargando geocercas...');
      const response = await geofenceService.getGeofences();

      if (response?.items?.geofences) {
        console.log('✅ [useGeofences] Geocercas cargadas:', {
          count: response.items.geofences.length,
          active: response.items.geofences.filter((g) => g.active === 1).length,
          data: response.items.geofences.map((g) => ({
            id: g.id,
            name: g.name,
            type: g.type,
            active: g.active,
            polygon_color: g.polygon_color,
          })),
        });
        setGeofences(response.items.geofences);
      } else {
        console.warn('⚠️ [useGeofences] Respuesta sin geocercas válidas:', response);
        setGeofences([]);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      console.error('❌ [useGeofences] Error cargando geocercas:', err);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshGeofences = useCallback(async () => {
    await loadGeofences();
  }, [loadGeofences]);

  const toggleGeofenceActive = useCallback(
    async (geofenceId: number, active: boolean): Promise<boolean> => {
      try {
        console.log(
          `🔄 [useGeofences] Cambiando estado geocerca ${geofenceId} a ${active ? 'activa' : 'inactiva'}`
        );

        const response = await geofenceService.changeActiveGeofence(geofenceId, active);

        if (response.status === 1) {
          // Actualizar el estado local
          setGeofences((prevGeofences) =>
            prevGeofences.map((geofence) =>
              geofence.id === geofenceId ? { ...geofence, active: active ? 1 : 0 } : geofence
            )
          );

          console.log(`✅ [useGeofences] Estado geocerca ${geofenceId} actualizado exitosamente`);
          return true;
        } else {
          console.error('❌ [useGeofences] Error en respuesta del servidor:', response);
          return false;
        }
      } catch (err) {
        console.error('❌ [useGeofences] Error cambiando estado geocerca:', err);
        return false;
      }
    },
    []
  );

  // Cargar geocercas al montar el componente
  useEffect(() => {
    loadGeofences();
  }, [loadGeofences]);

  return {
    geofences,
    isLoading,
    error,
    refreshGeofences,
    toggleGeofenceActive,
  };
}
