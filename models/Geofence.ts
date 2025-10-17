/**
 * Interfaz para coordenadas de latitud y longitud
 */
export interface LatLng {
  lat: number;
  lng: number;
}

/**
 * Interfaz para el modelo de Geocerca basado en la API de Talentus GPS
 */
export interface Geofence {
  id: number;
  user_id: number;
  group_id?: number | null;
  active: number;
  name: string;
  coordinates: string; // JSON string con array de coordenadas
  polygon_color: string;
  created_at: string;
  updated_at: string;
  type?: 'polygon' | 'circle';
  center?: LatLng;
  radius?: number;
  device_id?: number | null;
  speed_limit?: number;
  diem_rate_id?: number | null;

  // Campos procesados por el servicio
  parsedCoordinates?: { latitude: number; longitude: number }[];
  parsedCenter?: { latitude: number; longitude: number };
  strokeColor?: string;
  fillColor?: string;
}

/**
 * Respuesta de la API para geocercas
 */
export interface GeofencesResponse {
  status: number;
  items: {
    geofences: Geofence[];
  };
}

/**
 * Datos para crear una geocerca
 */
export interface CreateGeofenceData {
  name: string;
  active?: boolean;
  polygon_color: string;
  polygon: LatLng[];
  type: 'polygon' | 'circle';
  center?: LatLng;
  radius?: number;
  device_id?: number;
  group_id?: number;
}

/**
 * Datos para editar una geocerca
 */
export interface EditGeofenceData extends CreateGeofenceData {
  id: number;
}

/**
 * Grupo de geocercas
 */
export interface GeofenceGroup {
  id: number;
  user_id: number;
  title: string;
  open: boolean;
  geofences?: Geofence[];
}

/**
 * Respuesta de la API para grupos de geocercas
 */
export interface GeofenceGroupsResponse {
  status: number;
  items: GeofenceGroup[];
}
