/**
 * Interfaz para el modelo de Servicio que devuelve la API
 */
export interface Service {
  id: number;
  name: string;
  value: string;
  expiring: boolean;
}

/**
 * Estado del servicio
 */
export enum ServiceStatus {
  UPCOMING = 'upcoming',
  DUE = 'due',
  OVERDUE = 'overdue',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

/**
 * Historial de servicios realizados
 */
export interface ServiceHistory {
  id: string;
  serviceId: string;
  deviceId: string;
  date: string;
  notes?: string;
  odometer?: number;
  cost?: number;
  performedBy?: string;
  attachments?: string[];
  attributes?: {
    [key: string]: any;
  };
}
