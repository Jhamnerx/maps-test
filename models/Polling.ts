export interface Position {
  lat: number;
  lng: number;
  timestamp?: number;
}

export interface DeviceSensor {
  id: number;
  type: string;
  name: string;
  value: string;
  val: any;
  scale_value: number | null;
  tag_name: string;
  show_in_popup: number;
}

export interface DeviceService {
  id: number;
  name: string;
  value: string;
}

export interface DeviceIconColors {
  moving?: string;
  stopped?: string;
  offline?: string;
  engine?: string;
  disconnected?: string;
  excessive_speed?: string;
  blocked?: string;
}

export interface DeviceIcon {
  id: number;
  user_id: number | null;
  type: string;
  order: number;
  width: number;
  height: number;
  path: string;
  by_status: number;
}

export interface DeviceDriverData {
  id: number | null;
  user_id: number | null;
  device_id: number | null;
  name: string | null;
  rfid: string | null;
  phone: string | null;
  email: string | null;
  description: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface DeviceData {
  id: number;
  user_id: number;
  current_driver_id: number | null;
  timezone_id: number | null;
  traccar_device_id: number;
  icon_id: number;
  model_id: number | null;
  icon_colors: DeviceIconColors;
  active: number;
  kind: number;
  deleted: number;
  name: string;
  imei: string | null;
  fuel_measurement_id: number;
  fuel_quantity: string;
  fuel_price: string;
  fuel_per_km: string;
  fuel_per_h: string;
  sim_number: string | null;
  msisdn: string | null;
  device_model: string;
  plate_number: string;
  vin: string;
  registration_number: string;
  object_owner: string;
  additional_notes: string;
  authentication: string | null;
  comment: string;
  expiration_date: string | null;
  sim_expiration_date: string | null;
  sim_activation_date: string | null;
  installation_date: string | null;
  days_history: number | null;
  tail_color: string;
  tail_length: number;
  engine_hours: string;
  detect_engine: string;
  detect_speed: string;
  detect_distance: string | null;
  min_moving_speed: number;
  min_fuel_fillings: number;
  min_fuel_thefts: number;
  snap_to_road: number;
  gprs_templates_only: number;
  valid_by_avg_speed: number;
  max_speed: number | null;
  parameters: string;
  currents: any | null;
  created_at: string;
  updated_at: string;
  forward: any | null;
  device_type_id: number | null;
  app_tracker_login: number;
  fuel_detect_sec_after_stop: number;
  mtc: number;
  osinergmin: number;
  mininter: number;
  consatel: number;
  wisetrack: number;
  lbs: any | null;
  lastValidLatitude: number;
  lastValidLongitude: number;
  latest_positions: string;
  icon_type: string;
  enable: number;
  group_id: number;
  user_timezone_id: number | null;
  time: string;
  course: number;
  speed: number;
}

export interface Device {
  id: number;
  alarm: number;
  name: string;
  image: string | null;
  online: 'online' | 'offline' | 'ack';
  time: string;
  timestamp: number;
  acktimestamp: number;
  lat: number;
  lng: number;
  course: number;
  speed: number;
  altitude: number;
  icon_type: string;
  icon_color: string;
  icon_colors: DeviceIconColors;
  icon: DeviceIcon;
  power: string;
  address: string;
  protocol: string;
  driver: string;
  driver_data: DeviceDriverData;
  sensors: string | DeviceSensor[]; // JSON string or parsed array
  services: string | DeviceService[]; // JSON string or parsed array
  tail: string | Position[]; // JSON string or parsed array
  tail_color?: string; // Color para el rastro del dispositivo
  distance_unit_hour: string;
  unit_of_distance: string;
  unit_of_altitude: string;
  unit_of_capacity: string;
  stop_duration: string;
  stop_duration_sec: number;
  moved_timestamp: number;
  engine_status: any | null;
  detect_engine: string;
  engine_hours: string;
  total_distance: number;
  inaccuracy: any | null;
  sim_expiration_date: string | null;
  device_data: DeviceData;
  distancia_hoy: number;
  odometro_inicio: number | string;
  odometro_final: number | string;

  // Campos computados para el estado local
  isMoving?: boolean;
  isEngineOn?: boolean;
  lastUpdate?: Date;
  parsedSensors?: DeviceSensor[];
  parsedServices?: DeviceService[];
  parsedTail?: Position[];
}

/**
 * Funciones de transformación para convertir strings JSON a objetos
 */
export const DeviceTransformers = {
  /**
   * Convierte el campo tail de string JSON a array de posiciones
   */
  parseTail: (tail: string | Position[]): Position[] => {
    if (!tail) return [];

    if (Array.isArray(tail)) {
      // Ya es un array, convertir strings a números si es necesario
      return tail.map((pos) => ({
        lat: typeof pos.lat === 'string' ? parseFloat(pos.lat) : pos.lat,
        lng: typeof pos.lng === 'string' ? parseFloat(pos.lng) : pos.lng,
        timestamp: pos.timestamp,
      }));
    }

    if (typeof tail === 'string') {
      try {
        const parsed = JSON.parse(tail);
        if (Array.isArray(parsed)) {
          return parsed.map((pos) => ({
            lat: typeof pos.lat === 'string' ? parseFloat(pos.lat) : pos.lat,
            lng: typeof pos.lng === 'string' ? parseFloat(pos.lng) : pos.lng,
            timestamp: pos.timestamp,
          }));
        }
      } catch (error) {
        console.warn('Error parsing tail JSON:', error);
      }
    }

    return [];
  },

  /**
   * Convierte el campo sensors de string JSON a array de sensores
   */
  parseSensors: (sensors: string | DeviceSensor[]): DeviceSensor[] => {
    if (!sensors) return [];

    if (Array.isArray(sensors)) {
      return sensors;
    }

    if (typeof sensors === 'string') {
      try {
        const parsed = JSON.parse(sensors);
        return Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        console.warn('Error parsing sensors JSON:', error);
      }
    }

    return [];
  },

  /**
   * Convierte el campo services de string JSON a array de servicios
   */
  parseServices: (services: string | DeviceService[]): DeviceService[] => {
    if (!services) return [];

    if (Array.isArray(services)) {
      return services;
    }

    if (typeof services === 'string') {
      try {
        const parsed = JSON.parse(services);
        return Array.isArray(parsed) ? parsed : [];
      } catch (error) {
        console.warn('Error parsing services JSON:', error);
      }
    }

    return [];
  },

  /**
   * Transforma un dispositivo completo aplicando todas las transformaciones
   */
  transformDevice: (device: Device): Device => {
    return {
      ...device,
      parsedTail: DeviceTransformers.parseTail(device.tail),
      parsedSensors: DeviceTransformers.parseSensors(device.sensors),
      parsedServices: DeviceTransformers.parseServices(device.services),
    };
  },

  /**
   * Transforma un array de dispositivos
   */
  transformDevices: (devices: Device[]): Device[] => {
    return devices.map(DeviceTransformers.transformDevice);
  },
};

export interface DeviceGroup {
  id: number;
  title: string;
  items: Device[];
}

export interface DeviceEvent {
  id: number;
  device_id: number;
  type: string;
  message: string;
  timestamp: number;
  lat?: number;
  lng?: number;
  speed?: number;
  course?: number;
  data?: any;
}

export interface PollingResponse {
  items: Device[] | null;
  events: DeviceEvent[] | null;
  time: number;
  version: string;
}

export interface DevicesResponse {
  items: DeviceGroup[];
  time?: number;
  version?: string;
}

export interface PollingConfig {
  checkFrequency: number; // Segundos entre requests (default: 5)
  checkChatFrequency: number; // Frecuencia para chat (default: 5)
  checkChatUnreadFrequency: number; // Frecuencia para mensajes no leídos (default: 30)
  offlineTimeout: number; // Timeout para considerar offline (default: 60)
  maxRetries: number; // Máximo número de reintentos (default: 3)
  retryDelay: number; // Delay entre reintentos en ms (default: 1000)
  backgroundFrequency: number; // Frecuencia en background (default: 30)
  enabled: boolean; // Si el polling está habilitado
  pauseOnLowBattery: boolean; // Pausar con batería baja
  pauseOnSlowNetwork: boolean; // Pausar con red lenta
}

export interface DeviceFilters {
  groupIds?: number[];
  deviceIds?: number[];
  statuses?: ('online' | 'offline' | 'ack')[];
  search?: string;
  showOnlyMoving?: boolean;
  showOnlyWithAlarms?: boolean;
}

export interface PollingState {
  isActive: boolean;
  isLoading: boolean;
  isPaused: boolean;
  lastUpdate: Date | null;
  lastTimestamp: number;
  devices: Device[];
  deviceGroups: DeviceGroup[];
  events: DeviceEvent[];
  error: Error | null;
  retryCount: number;
  config: PollingConfig;
  networkStatus: 'connected' | 'disconnected' | 'slow';
  appState: 'active' | 'background' | 'inactive';
}

export interface DeviceState {
  id: number;
  isOnline: boolean;
  isMoving: boolean;
  isEngineOn: boolean;
  hasAlarm: boolean;
  batteryLevel?: number;
  fuelLevel?: number;
  lastPosition: Position;
  lastUpdate: Date;
  stopDuration: number; // en segundos
  distanceToday: number;
}

export interface MapMarkerData {
  device: Device;
  position: Position;
  rotation: number;
  color: string;
  icon: string;
  isSelected: boolean;
  isAnimating: boolean;
}

export interface PollingMetrics {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  lastResponseTime: number;
  devicesCount: number;
  activeDevicesCount: number;
  updatedDevicesCount: number;
  startTime: Date;
  uptime: number; // en segundos
}
