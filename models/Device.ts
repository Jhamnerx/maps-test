import { Sensor } from './Sensor';
import { Service } from './Service';

/**
 * Modelo base de dispositivo según respuesta de la API
 * Usado tanto en get_devices como en get_devices_latest
 */
export interface Device {
  id: number;
  alarm: number;
  name: string;
  image: string | null;
  online: string; // "ack", "offline", etc.
  time: string; // Formato: "30-08-2025 00:07:27"
  timestamp: number;
  acktimestamp: number;
  lat: number;
  lng: number;
  course: number;
  speed: number;
  altitude: number;
  icon_type: string;
  icon_color: string;
  icon_colors: Record<string, string>;
  icon: {
    id: number;
    user_id: number | null;
    type: string;
    order: number | null;
    width: number;
    height: number;
    path: string;
    by_status: number;
  };
  power: string;
  address: string;
  protocol: string | null;
  driver: string;
  driver_data: Record<string, any>;

  // Sensores y servicios pueden venir como string (JSON) o array
  sensors: Sensor[] | string;
  services: Service[] | string;

  // Tail puede venir como string (JSON) o array
  tail: { lat: string; lng: string }[] | string;

  distance_unit_hour: string;
  unit_of_distance: string;
  unit_of_altitude: string;
  unit_of_capacity: string;
  stop_duration: string;
  stop_duration_sec: number;
  moved_timestamp: number;
  engine_status: string | null;
  detect_engine: string;
  engine_hours: string;
  total_distance: number;
  inaccuracy: string | null;
  sim_number?: string;
  msisdn?: string;
  vin?: string;
  plate_number?: string;
  registration_number?: string;
  object_owner?: string;
  device_model?: string;
  sim_expiration_date: string | null;
  device_data: Record<string, any>;
  lastValidLatitude: number | null;
  lastValidLongitude: number | null;
  latest_positions: string;
  enable: number;
  group_id: number;
  user_timezone_id: number | null;
  imei?: string;
  active?: number;
  expiration_date?: string;
  odometro_final?: number | string; // Puede ser número o "N / A"

  // Campos adicionales que vienen en get_devices_latest
  distancia_hoy?: number;
  odometro_inicio?: number;
}

/**
 * Modelo extendido de dispositivo para uso interno
 * Incluye campos procesados y calculados
 */
export interface UnifiedDevice extends Device {
  // Campos de grupo (procesados desde group_id y respuesta de API)
  group_title?: string; // Título del grupo obtenido desde DeviceGroup.title
  // Nota: group_id ya está disponible desde Device base

  // Campos procesados
  parsedSensors?: Sensor[];
  parsedServices?: Service[];
  parsedTail?: { lat: number; lng: number; timestamp?: number }[];

  // Estados calculados
  isMoving?: boolean;
  isEngineOn?: boolean;
  isOnline?: boolean;

  // Metadatos
  lastUpdate?: Date;
  lastApiUpdate?: number;
  _cached?: boolean;
}

/**
 * Respuesta de get_devices - Dispositivos agrupados
 */
export interface DeviceGroup {
  id: number;
  title: string;
  items: Device[];
}

/**
 * Respuesta de get_devices API
 */
export interface GetDevicesResponse {
  data?: DeviceGroup[];
  status?: string;
}

/**
 * Respuesta de get_devices_latest - Dispositivos planos con actualizaciones
 */
export interface GetDevicesLatestResponse {
  status?: number;
  items: Device[]; // Dispositivos sin agrupar
  events: any[]; // Eventos relacionados
  time: number; // Timestamp de la respuesta
  version: string; // Versión de la API
}

/**
 * Métricas calculadas de dispositivos
 */
export interface DeviceMetrics {
  total: number;
  online: number;
  offline: number;
  moving: number;
  stopped: number;
  withEngine: number;
  withoutEngine: number;
  byGroup: Record<string, number>;
  byStatus: Record<string, number>;
  lastUpdate: Date;
}

/**
 * Filtros para búsqueda de dispositivos
 */
export interface DeviceFilters {
  groupId?: number;
  status?: 'online' | 'offline' | 'moving' | 'stopped';
  engineOn?: boolean;
  search?: string;
}

/**
 * Resultado de carga inicial de dispositivos
 */
export interface LoadDevicesResult {
  devices: UnifiedDevice[];
  groups: DeviceGroup[];
  metrics: DeviceMetrics;
  timestamp: number;
  success: boolean;
  error?: string;
}

/**
 * Resultado de actualización de dispositivos
 */
export interface UpdateDevicesResult {
  updatedDevices: UnifiedDevice[];
  events: any[];
  metrics: DeviceMetrics;
  timestamp: number;
  success: boolean;
  error?: string;
}
