export interface SocketConfig {
  domain: string;
  httpPort: number;
  httpsPort: number;
  userId?: string;
  channels?: SocketChannels;
}

export interface SocketChannels {
  userChannel: string;
  deviceChannels?: string[];
  chatChannels?: string[];
}

export interface UserSetupData {
  item: {
    id: number;
    email: string;
    phone_number: string;
    lang: string;
    timezone_id: number;
    unit_of_distance: string;
    unit_of_capacity: string;
    unit_of_altitude: string;
    duration_format: string;
    week_start_day: number;
    top_toolbar_open: number;
    ungrouped_open: any;
    map_controls: any;
    settings: any;
  };
  status: number;
}

// Eventos de notificación
export interface NoticeEvent {
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
}

// Eventos de chat
export interface MessageEvent {
  id: number;
  message: string;
  chat_id: number;
  sender: {
    id: number;
    name: string;
    email?: string;
  };
  created_at: string;
  chat_url?: string;
}

// Eventos de cámara de dispositivo
export interface DeviceCameraCreateEvent {
  success: boolean;
  device_id: number;
  camera: {
    id: number;
    name: string;
    stream_url?: string;
  };
}

// Eventos de media
export interface MediaConvertedEvent {
  device_id: number;
  name: string;
  path: string;
  url?: string;
}

export interface MediaConvertFailEvent {
  message: string;
  device_id: number;
  error_code?: string;
}

// Eventos de geocercas
export interface GeofenceUpdatedEvent {
  geofence: {
    id: number;
    name: string;
    coordinates: [number, number][];
    user_id: number;
    color?: string;
    active?: boolean;
  };
}

// Eventos de tareas
export interface TaskEvent {
  task: {
    id: number;
    title: string;
    description?: string;
    status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'cancelled';
    priority?: 'low' | 'medium' | 'high';
    assigned_to?: number;
    due_date?: string;
    created_at: string;
    updated_at: string;
  };
}

// Estados de conexión
export type SocketConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'error';

export interface SocketState {
  status: SocketConnectionStatus;
  isOnline: boolean;
  lastConnected?: Date;
  lastDisconnected?: Date;
  reconnectAttempts: number;
  error?: string;
}

// Tipos de eventos que pueden ser emitidos
export interface SocketEventMap {
  // Eventos del cliente al servidor
  join: string; // canal a unirse
  leave: string; // canal a abandonar
  send_message: {
    chat_id: number;
    message: string;
    recipient_id?: number;
  };

  // Eventos del servidor al cliente
  notice: NoticeEvent;
  message: MessageEvent;
  device_camera_create: DeviceCameraCreateEvent;
  media_converted: MediaConvertedEvent;
  media_convert_fail: MediaConvertFailEvent;
  geofence_updated: GeofenceUpdatedEvent;
  task: TaskEvent;

  // Eventos de conexión
  connect: void;
  disconnect: string;
  connect_error: Error;
  reconnect: number;
  reconnect_attempt: number;
  reconnect_error: Error;
  reconnect_failed: void;
}

// Configuración de listeners
export interface SocketEventListeners {
  onNotice?: (data: NoticeEvent) => void;
  onMessage?: (data: MessageEvent) => void;
  onDeviceCameraCreate?: (data: DeviceCameraCreateEvent) => void;
  onMediaConverted?: (data: MediaConvertedEvent) => void;
  onMediaConvertFail?: (data: MediaConvertFailEvent) => void;
  onGeofenceUpdated?: (data: GeofenceUpdatedEvent) => void;
  onTask?: (data: TaskEvent) => void;
  onConnectionChange?: (status: SocketConnectionStatus) => void;
  onError?: (error: string) => void;
}

// Configuración de logging
export interface SocketLogEntry {
  timestamp: Date;
  level: 'info' | 'warning' | 'error' | 'debug';
  category: 'connection' | 'event' | 'channel' | 'error';
  message: string;
  data?: any;
}

// Queue de eventos offline
export interface OfflineEvent {
  id: string;
  event: string;
  data: any;
  timestamp: Date;
  retryCount: number;
}
