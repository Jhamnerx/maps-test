import { api } from './apiClient';

// Interfaces para la respuesta de servicios
export interface DeviceService {
  id: number;
  user_id: number;
  device_id: number;
  name: string;
  expiration_by: 'odometer' | 'days' | 'engine_hours';
  interval: number;
  last_service: string;
  trigger_event_left: number;
  renew_after_expiration: number;
  expires: string;
  expires_date: string | null;
  remind: number;
  remind_date: string | null;
  event_sent: number;
  expired: number;
  email: string;
  mobile_phone: string;
  description: string;
  device?: any; // Información opcional del dispositivo
}

export interface ServicesResponse {
  current_page: number;
  data: DeviceService[];
  first_page_url: string | null;
  from: number;
  last_page: number;
  last_page_url: string | null;
  links: {
    url: string | null;
    label: string;
    active: boolean;
  }[];
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number;
  total: number;
  url: string;
  status: number;
}

export class ServiceService {
  /**
   * Obtener servicios de un dispositivo específico
   */
  static async getDeviceServices(deviceId: number): Promise<ServicesResponse> {
    try {
      const response = await api.get('/get_services', {
        params: {
          device_id: deviceId,
        },
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching device services:', error);
      throw error;
    }
  }

  /**
   * Verificar si un servicio tiene sensor configurado
   */
  static hasSensorConfigured(service: DeviceService): boolean {
    return !service.expires.includes('Sensor') && !service.expires.includes('no fue encontrado');
  }

  /**
   * Obtener mensaje para servicios sin sensor configurado
   */
  static getNoSensorMessage(expiration_by: string): string {
    switch (expiration_by) {
      case 'odometer':
        return 'Sensor de odómetro no configurado';
      case 'engine_hours':
        return 'Sensor de horas de motor no configurado';
      default:
        return 'Sensor no configurado';
    }
  }

  /**
   * Obtener el progreso de un servicio basado en su tipo de expiración
   */
  static getServiceProgress(service: DeviceService): {
    percentage: number;
    remaining: number;
    total: number;
    unit: string;
    sensorConfigured: boolean;
  } {
    const { expiration_by, interval, last_service, device } = service;
    const sensorConfigured = this.hasSensorConfigured(service);

    switch (expiration_by) {
      case 'odometer': {
        // Verificar si el sensor está configurado
        if (!sensorConfigured) {
          return {
            percentage: 0,
            remaining: 0,
            total: interval,
            unit: 'Km',
            sensorConfigured: false,
          };
        }

        // Para odómetro: (last_service + interval) - odometer_value del sensor
        let currentOdometer = 0;

        if (device && device.parsedSensors) {
          const odometerSensor = device.parsedSensors.find(
            (sensor: any) => sensor.type === 'odometer'
          );
          if (odometerSensor && odometerSensor.value) {
            currentOdometer = parseFloat(odometerSensor.value) || 0;
          }
        }

        const total = parseFloat(last_service) + interval; // total = last_service + interval
        const remaining = Math.round(Math.max(0, total - currentOdometer)); // Redondeado a entero
        const used = currentOdometer - parseFloat(last_service);
        const progress = Math.min(100, Math.max(0, (used / interval) * 100));

        return {
          percentage: progress,
          remaining: remaining,
          total: interval,
          unit: 'Km',
          sensorConfigured: true,
        };
      }

      case 'days': {
        // Para días siempre está disponible (no requiere sensor específico)
        if (service.expires_date) {
          const targetDate = new Date(service.expires_date);
          const currentDate = new Date();
          const remainingDays = Math.round(
            Math.max(0, (targetDate.getTime() - currentDate.getTime()) / (24 * 60 * 60 * 1000))
          );

          // Calcular progreso basado en el intervalo total
          const lastServiceDate = new Date(last_service);
          const elapsedDays = Math.floor(
            (currentDate.getTime() - lastServiceDate.getTime()) / (24 * 60 * 60 * 1000)
          );
          const progress = Math.min(100, Math.max(0, (elapsedDays / interval) * 100));

          return {
            percentage: progress,
            remaining: remainingDays,
            total: interval,
            unit: 'días',
            sensorConfigured: true,
          };
        } else {
          // Fallback al cálculo anterior si no hay expires_date
          const lastServiceDate = new Date(last_service);
          const currentDate = new Date();
          const elapsedDays = Math.floor(
            (currentDate.getTime() - lastServiceDate.getTime()) / (24 * 60 * 60 * 1000)
          );

          const remaining = Math.round(Math.max(0, interval - elapsedDays));
          const progress = Math.min(100, Math.max(0, (elapsedDays / interval) * 100));

          return {
            percentage: progress,
            remaining: remaining,
            total: interval,
            unit: 'días',
            sensorConfigured: true,
          };
        }
      }

      case 'engine_hours': {
        // Verificar si el sensor está configurado
        if (!sensorConfigured) {
          return {
            percentage: 0,
            remaining: 0,
            total: interval,
            unit: 'horas',
            sensorConfigured: false,
          };
        }

        // Para horas de motor: (last_service + interval) - engine_hours del sensor
        let currentEngineHours = 0;

        if (device && device.parsedSensors) {
          const engineHoursSensor = device.parsedSensors.find(
            (sensor: any) =>
              sensor.type === 'engine_hours' || sensor.name?.toLowerCase().includes('horas')
          );
          if (engineHoursSensor && engineHoursSensor.value) {
            currentEngineHours = parseFloat(engineHoursSensor.value) || 0;
          }
        }

        const total = parseFloat(last_service) + interval; // total = last_service + interval
        const remaining = Math.round(Math.max(0, total - currentEngineHours)); // Redondeado a entero
        const used = currentEngineHours - parseFloat(last_service);
        const progress = Math.min(100, Math.max(0, (used / interval) * 100));

        return {
          percentage: progress,
          remaining: remaining,
          total: interval,
          unit: 'horas',
          sensorConfigured: true,
        };
      }

      default:
        return {
          percentage: 0,
          remaining: 0,
          total: interval,
          unit: 'unidades',
          sensorConfigured: false,
        };
    }
  }

  /**
   * Determinar el estado de un servicio
   */
  static getServiceStatus(service: DeviceService): {
    status: 'expired' | 'warning' | 'good' | 'no_sensor';
    color: string;
    bgColor: string;
    borderColor: string;
    icon: string;
  } {
    const progress = this.getServiceProgress(service);

    // Si no tiene sensor configurado
    if (!progress.sensorConfigured) {
      return {
        status: 'no_sensor',
        color: '#6b7280',
        bgColor: 'bg-gray-50',
        borderColor: 'border-gray-200',
        icon: 'alert-circle',
      };
    }

    if (service.expired === 1) {
      return {
        status: 'expired',
        color: '#dc2626',
        bgColor: 'bg-red-50',
        borderColor: 'border-red-200',
        icon: 'alert-circle',
      };
    }

    if (progress.percentage >= 80) {
      return {
        status: 'warning',
        color: '#d97706',
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-200',
        icon: 'warning',
      };
    }

    return {
      status: 'good',
      color: '#16a34a',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      icon: 'checkmark-circle',
    };
  }

  /**
   * Obtener el icono apropiado según el tipo de servicio
   */
  static getServiceTypeIcon(expiration_by: string): string {
    switch (expiration_by) {
      case 'odometer':
        return 'speedometer';
      case 'days':
        return 'calendar';
      case 'engine_hours':
        return 'time';
      default:
        return 'construct';
    }
  }

  /**
   * Formatear la fecha de expiración
   */
  static formatExpirationDate(service: DeviceService): string {
    if (service.expires_date) {
      const date = new Date(service.expires_date);
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    }
    return 'Sin fecha';
  }
}

export { ServiceService as serviceService };
