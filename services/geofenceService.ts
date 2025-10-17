import { api } from './apiClient';
import {
  GeofencesResponse,
  CreateGeofenceData,
  EditGeofenceData,
  Geofence,
} from '../models/Geofence';

/**
 * Servicio para manejar operaciones relacionadas con geocercas
 */
class GeofenceService {
  /**
   * Procesa las coordenadas de una geocerca
   */
  private processCoordinates(coordinates: string): { latitude: number; longitude: number }[] {
    try {
      const parsed = JSON.parse(coordinates);
      if (Array.isArray(parsed)) {
        return parsed.map((coord: { lat: number; lng: number }) => ({
          latitude: typeof coord.lat === 'string' ? parseFloat(coord.lat) : coord.lat,
          longitude: typeof coord.lng === 'string' ? parseFloat(coord.lng) : coord.lng,
        }));
      }
      return [];
    } catch (error) {
      console.warn('Error parseando coordenadas de geocerca:', coordinates, error);
      return [];
    }
  }

  /**
   * Procesa una geocerca individual
   */
  private processGeofence(geofence: any): Geofence {
    // console.log(`🔧 [GeofenceService] Procesando geocerca: ${geofence.name}`, {
    //   id: geofence.id,
    //   type: geofence.type,
    //   hasCenter: !!geofence.center,
    //   center: geofence.center,
    //   radius: geofence.radius,
    //   hasCoordinates: !!geofence.coordinates,
    // });

    const processed = {
      ...geofence,
      // Procesar coordenadas
      parsedCoordinates: this.processCoordinates(geofence.coordinates),
      // Colores para el polígono
      strokeColor: geofence.polygon_color,
      fillColor: `${geofence.polygon_color}30`, // Agregar transparencia 30 (hex)
      // Procesar centro si es círculo
      parsedCenter: geofence.center
        ? {
            latitude:
              typeof geofence.center.lat === 'string'
                ? parseFloat(geofence.center.lat)
                : geofence.center.lat,
            longitude:
              typeof geofence.center.lng === 'string'
                ? parseFloat(geofence.center.lng)
                : geofence.center.lng,
          }
        : undefined,
    };

    // console.log(`✅ [GeofenceService] Geocerca procesada: ${geofence.name}`, {
    //   id: geofence.id,
    //   type: processed.type,
    //   parsedCenter: processed.parsedCenter,
    //   radius: processed.radius,
    //   parsedCoordinatesCount: processed.parsedCoordinates?.length,
    // });

    return processed;
  }

  /**
   * Obtiene la lista de todas las geocercas
   */
  async getGeofences(): Promise<GeofencesResponse> {
    console.log('🌐 [GeofenceService] Solicitando geocercas...');
    const response = await api.get('/get_geofences');

    console.log('📡 [GeofenceService] Respuesta recibida:', {
      hasData: !!response.data,
      hasItems: !!response.data?.items,
      hasGeofences: !!response.data?.items?.geofences,
      geofenceCount: response.data?.items?.geofences?.length || 0,
    });

    // Procesar geocercas
    if (response.data?.items?.geofences) {
      response.data.items.geofences = response.data.items.geofences.map((geofence: any) => {
        const processed = this.processGeofence(geofence);
        console.log(`🗺️ [GeofenceService] Geocerca procesada: ${geofence.name}`, {
          id: geofence.id,
          type: geofence.type,
          active: geofence.active,
          coordinatesCount: processed.parsedCoordinates?.length || 0,
          hasCenter: !!processed.parsedCenter,
          radius: geofence.radius,
          speedLimit: geofence.speed_limit,
        });
        return processed;
      });
    }

    return response.data;
  }

  /**
   * Crea una nueva geocerca
   */
  async addGeofence(geofenceData: CreateGeofenceData): Promise<{ status: number; id?: number }> {
    const response = await api.post('/add_geofence', geofenceData);
    return response.data;
  }

  /**
   * Edita una geocerca existente
   */
  async editGeofence(geofenceData: EditGeofenceData): Promise<{ status: number }> {
    const response = await api.post('/edit_geofence', geofenceData);
    return response.data;
  }

  /**
   * Elimina una geocerca
   */
  async destroyGeofence(geofenceId: number): Promise<{ status: number }> {
    const response = await api.get(`/destroy_geofence?geofence_id=${geofenceId}`);
    return response.data;
  }

  /**
   * Activa o desactiva una geocerca
   */
  async changeActiveGeofence(geofenceId: number, active: boolean): Promise<{ status: number }> {
    console.log(
      `🔄 [GeofenceService] Cambiando estado geocerca ${geofenceId} a ${active ? 'activa' : 'inactiva'}`
    );

    const response = await api.get('/change_active_geofence', {
      params: {
        id: geofenceId,
        active: active ? 1 : 0,
      },
    });

    console.log(`✅ [GeofenceService] Estado geocerca ${geofenceId} actualizado:`, response.data);
    return response.data;
  }

  /**
   * Verifica si un punto está dentro de geocercas
   */
  async pointInGeofences(lat: number, lng: number): Promise<{ status: number; zones: string[] }> {
    const response = await api.get(`/point_in_geofences?lat=${lat}&lng=${lng}`);
    return response.data;
  }
}

export const geofenceService = new GeofenceService();

// Exportaciones legacy para compatibilidad
export const getGeofences = () => geofenceService.getGeofences();
export const addGeofence = (data: CreateGeofenceData) => geofenceService.addGeofence(data);
export const editGeofence = (data: EditGeofenceData) => geofenceService.editGeofence(data);
export const destroyGeofence = (id: number) => geofenceService.destroyGeofence(id);
export const changeActiveGeofence = (id: number, active: boolean) =>
  geofenceService.changeActiveGeofence(id, active);
export const pointInGeofences = (lat: number, lng: number) =>
  geofenceService.pointInGeofences(lat, lng);
