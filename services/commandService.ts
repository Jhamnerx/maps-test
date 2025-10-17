import { api } from './apiClient';

// ==================== INTERFACES Y TIPOS ====================

/**
 * Dispositivo para comandos GPRS
 */
export interface DeviceGprs {
  id: number;
  value: string;
}

/**
 * Template de SMS/GPRS
 */
export interface CommandTemplate {
  id: string;
  title: string;
  message: string | null;
}

/**
 * Comando disponible
 */
export interface AvailableCommand {
  id: string;
  value: string;
}

/**
 * Unidad de tiempo
 */
export interface TimeUnit {
  id: string;
  value: string;
}

/**
 * Índice numérico
 */
export interface NumberIndex {
  id: number;
  value: string;
}

/**
 * Acción disponible
 */
export interface CommandAction {
  id: number;
  value: string;
}

/**
 * Comandos por protocolo
 */
export interface CommandsByProtocol {
  default?: {
    engineStop?: string;
    engineResume?: string;
    alarmArm?: string;
    alarmDisarm?: string;
    positionSingle?: string;
    positionPeriodic?: string;
    positionStop?: string;
    movementAlarm?: string;
    setTimezone?: string;
    rebootDevice?: string;
    sendSms?: string;
    custom?: string;
  };
  watch?: {
    sosNumber?: string;
    alarmSos?: string;
    alarmBattery?: string;
    alarmRemove?: string;
    rebootDevice?: string;
    silenceTime?: string;
    alarmClock?: string;
    setPhonebook?: string;
  };
  pt502?: {
    engineStop?: string;
    engineResume?: string;
  };
}

/**
 * Respuesta de send_command_data
 */
export interface SendCommandDataResponse {
  devices_sms: any[];
  devices_gprs: DeviceGprs[];
  sms_templates: CommandTemplate[];
  gprs_templates: CommandTemplate[];
  commands: AvailableCommand[];
  units: TimeUnit[];
  number_index: NumberIndex[];
  actions: CommandAction[];
  devices_protocols: Record<string, string>;
  commands_all: CommandsByProtocol;
  status: number;
}

/**
 * Usuario en comando enviado
 */
export interface CommandUser {
  id: number;
  email: string;
  active: boolean;
}

/**
 * Dispositivo en comando enviado
 */
export interface CommandDevice {
  id: number;
  name: string;
}

/**
 * Comando enviado
 */
export interface SentCommand {
  id: number;
  user_id: number;
  imei: string;
  connection: string;
  command_title: string;
  parameters: any;
  response: string | null;
  status: boolean;
  created_at: string;
  updated_at: string;
  device?: CommandDevice;
  user?: CommandUser;
}

/**
 * Respuesta paginada de comandos enviados
 */
export interface SentCommandsResponse {
  data: SentCommand[];
  pagination: {
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
    from: number;
    to: number;
  };
}

/**
 * Opción de atributo de comando
 */
export interface CommandAttributeOption {
  id: string | number;
  title: string;
}

/**
 * Atributo de comando de dispositivo
 */
export interface DeviceCommandAttribute {
  type: 'string' | 'integer' | 'text' | 'select';
  name: string;
  html_name?: string;
  title: string;
  options?: CommandAttributeOption[];
  default?: string | number | null;
  description?: string;
  validation?: string;
  required?: boolean;
}

/**
 * Comando de dispositivo
 */
export interface DeviceCommand {
  type: string;
  title: string;
  connection?: string;
  attributes?: DeviceCommandAttribute[];
}

/**
 * Respuesta de éxito genérica
 */
export interface SuccessResponse {
  success: boolean;
  message?: string;
}

// ==================== FUNCIONES DEL SERVICIO ====================

/**
 * Obtiene datos para crear comandos GPRS/SMS
 * @returns Datos necesarios para enviar comandos
 */
export const getSendCommandData = async (): Promise<SendCommandDataResponse> => {
  try {
    const response = await api.get('/send_command_data');
    return response.data;
  } catch (error) {
    console.error('Error obteniendo datos de comandos:', error);
    throw error;
  }
};

/**
 * Envía un comando GPRS a un dispositivo
 * @param deviceId ID del dispositivo
 * @param type Tipo de comando
 * @param message Mensaje del comando
 * @returns Resultado del envío
 */
export const sendGprsCommand = async (
  deviceId: number,
  type: string,
  message: string
): Promise<SuccessResponse> => {
  try {
    const formData = new FormData();
    formData.append('device_id', deviceId.toString());
    formData.append('type', type);
    formData.append('message', message);

    const response = await api.post('/send_gprs_command', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error(`Error enviando comando GPRS a dispositivo ${deviceId}:`, error);
    throw error;
  }
};

/**
 * Envía un comando SMS a dispositivos
 * @param message Mensaje SMS
 * @param devices Array de IDs de dispositivos
 * @returns Resultado del envío
 */
export const sendSmsCommand = async (
  message: string,
  devices: number[]
): Promise<SuccessResponse> => {
  try {
    const formData = new FormData();
    formData.append('message', message);
    devices.forEach((deviceId, index) => {
      formData.append(`devices[${index}]`, deviceId.toString());
    });

    const response = await api.post('/send_sms_command', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error enviando comando SMS:', error);
    throw error;
  }
};

/**
 * Obtiene comandos disponibles para un dispositivo específico
 * @param deviceId ID del dispositivo
 * @returns Array de comandos disponibles para el dispositivo
 */
export const getDeviceCommands = async (deviceId: number): Promise<DeviceCommand[]> => {
  try {
    const response = await api.get('/get_device_commands', {
      params: { device_id: deviceId },
    });
    return response.data;
  } catch (error) {
    console.error(`Error obteniendo comandos para dispositivo ${deviceId}:`, error);
    throw error;
  }
};

/**
 * Obtiene el historial de comandos enviados
 * @param params Parámetros de consulta (sorting, includes, connection, search, etc.)
 * @returns Historial paginado de comandos enviados
 */
export const getSentCommands = async (
  params: {
    sorting?: {
      sort_by?: string;
      sort?: 'ASC' | 'DESC';
    };
    includes?: string[];
    connection?: string;
    search?: string;
    page?: number;
    per_page?: number;
  } = {}
): Promise<SentCommandsResponse> => {
  try {
    const queryParams: any = {};

    // Manejo de parámetros de sorting
    if (params.sorting?.sort_by) {
      queryParams['sorting[sort_by]'] = params.sorting.sort_by;
    }
    if (params.sorting?.sort) {
      queryParams['sorting[sort]'] = params.sorting.sort;
    }

    // Otros parámetros
    if (params.includes) {
      queryParams.includes = params.includes;
    }
    if (params.connection) {
      queryParams.connection = params.connection;
    }
    if (params.search) {
      queryParams.search = params.search;
    }
    if (params.page) {
      queryParams.page = params.page;
    }
    if (params.per_page) {
      queryParams.per_page = params.per_page;
    }

    const response = await api.get('/sent_commands', {
      params: queryParams,
    });
    return response.data;
  } catch (error) {
    console.error('Error obteniendo comandos enviados:', error);
    throw error;
  }
};
