import { api } from './apiClient';
import { Group } from '../models/Group';
import { Device, DeviceGroup, UnifiedDevice, GetDevicesLatestResponse } from '../models/Device';
import { Sensor } from '../models/Sensor';
import { Service } from '../models/Service';

// ==================== INTERFACES PRINCIPALES ====================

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

export interface DeviceFilters {
  groupId?: number;
  status?: 'online' | 'offline' | 'moving' | 'stopped';
  engineOn?: boolean;
  search?: string;
}

export interface LoadDevicesResult {
  devices: UnifiedDevice[];
  groups: DeviceGroup[];
  metrics: DeviceMetrics;
  timestamp: number;
  success: boolean;
  error?: string;
}

export interface UpdateDevicesResult {
  updatedDevices: UnifiedDevice[];
  events: any[];
  metrics: DeviceMetrics;
  timestamp: number;
  success: boolean;
  error?: string;
}

// ==================== SERVICIO UNIFICADO DE DISPOSITIVOS ====================

class DeviceService {
  private static instance: DeviceService;
  private devices: Map<number, UnifiedDevice> = new Map();
  private groups: Map<number, DeviceGroup> = new Map();
  private lastUpdateTimestamp: number = 0;
  private metrics: DeviceMetrics = this.getEmptyMetrics();
  private isInitialized: boolean = false;

  static getInstance(): DeviceService {
    if (!DeviceService.instance) {
      DeviceService.instance = new DeviceService();
    }
    return DeviceService.instance;
  }

  private getEmptyMetrics(): DeviceMetrics {
    return {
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
    };
  }

  // ==================== MÉTODOS PRINCIPALES ====================

  /**
   * Carga inicial completa de dispositivos
   */
  async loadAllDevices(): Promise<LoadDevicesResult> {
    const startTime = Date.now();
    console.log('🔄 [DeviceService] Iniciando carga completa de dispositivos...');

    try {
      console.log('🌐 [DeviceService] Realizando petición a /get_devices...');
      const response = await api.get<DeviceGroup[]>('/get_devices');

      console.log('📡 [DeviceService] Respuesta recibida:', {
        hasData: !!response.data,
        dataType: typeof response.data,
        isArray: Array.isArray(response.data),
        length: response.data?.length || 0,
        status: response.status,
      });

      if (!response.data || !Array.isArray(response.data)) {
        console.error('❌ [DeviceService] Respuesta inválida:', response.data);
        throw new Error('Respuesta inválida del servidor');
      }

      console.log('🧹 [DeviceService] Limpiando datos anteriores...');
      // Limpiar datos anteriores
      this.devices.clear();
      this.groups.clear();

      console.log('🔧 [DeviceService] Procesando grupos y dispositivos...');
      // Procesar grupos y dispositivos
      const processedDevices: UnifiedDevice[] = [];

      response.data.forEach((group: DeviceGroup, groupIndex) => {
        console.log(`📁 [DeviceService] Procesando grupo ${groupIndex}:`, {
          id: group.id,
          title: group.title,
          hasItems: !!group.items,
          itemsType: typeof group.items,
          itemsIsArray: Array.isArray(group.items),
          itemsLength: group.items?.length || 0,
        });

        try {
          // Guardar información del grupo
          this.groups.set(group.id, group);

          // Procesar dispositivos del grupo
          if (group.items && Array.isArray(group.items)) {
            group.items.forEach((device: Device, deviceIndex) => {
              try {
                console.log(
                  `📱 [DeviceService] Procesando dispositivo ${deviceIndex} del grupo ${group.id}:`,
                  {
                    id: device.id,
                    name: device.name,
                    hasValidId: typeof device.id === 'number',
                  }
                );

                const unifiedDevice = this.processDeviceData(device, group);
                this.devices.set(unifiedDevice.id, unifiedDevice);
                processedDevices.push(unifiedDevice);

                console.log(`✅ [DeviceService] Dispositivo ${device.id} procesado exitosamente`);
              } catch (deviceError) {
                console.error(
                  `❌ [DeviceService] Error procesando dispositivo ${deviceIndex}:`,
                  deviceError
                );
                console.error(`❌ [DeviceService] Datos del dispositivo problemático:`, device);
              }
            });
          } else {
            console.warn(`⚠️ [DeviceService] Grupo ${group.id} no tiene items válidos`);
          }
        } catch (groupError) {
          console.error(`❌ [DeviceService] Error procesando grupo ${groupIndex}:`, groupError);
          console.error(`❌ [DeviceService] Datos del grupo problemático:`, group);
        }
      });

      console.log('📊 [DeviceService] Calculando métricas...');
      // Actualizar timestamp y métricas
      this.lastUpdateTimestamp = Math.floor(Date.now() / 1000);
      this.metrics = this.calculateMetrics();
      this.isInitialized = true;

      const loadTime = Date.now() - startTime;
      console.log(`✅ [DeviceService] Carga completa finalizada:`, {
        dispositivos: processedDevices.length,
        grupos: this.groups.size,
        tiempo: `${loadTime}ms`,
      });

      return {
        devices: processedDevices,
        groups: Array.from(this.groups.values()),
        metrics: this.metrics,
        timestamp: this.lastUpdateTimestamp,
        success: true,
      };
    } catch (error) {
      console.error('🚨 [DeviceService] Error en carga completa:', error);
      console.error(
        '🚨 [DeviceService] Error stack:',
        error instanceof Error ? error.stack : 'No stack'
      );
      console.error('🚨 [DeviceService] Error type:', typeof error);
      console.error('🚨 [DeviceService] Error details:', {
        message: error instanceof Error ? error.message : String(error),
        name: error instanceof Error ? error.name : 'Unknown',
        code: (error as any)?.code,
        response: (error as any)?.response,
      });

      return {
        devices: [],
        groups: [],
        metrics: this.getEmptyMetrics(),
        timestamp: 0,
        success: false,
        error: error instanceof Error ? error.message : 'Error desconocido',
      };
    }
  }

  /**
   * Obtiene actualizaciones incrementales
   */
  async getDeviceUpdates(fromTimestamp?: number): Promise<UpdateDevicesResult> {
    const timestamp = fromTimestamp || this.lastUpdateTimestamp;
    console.log(`🔄 [DeviceService] Obteniendo actualizaciones desde timestamp: ${timestamp}`);
    console.log(`📊 [DeviceService] Estado actual: ${this.devices.size} dispositivos en memoria`);

    try {
      const params: any = {};
      if (timestamp > 0) {
        params.time = timestamp.toString();
      }

      const response = await api.get<GetDevicesLatestResponse>('/get_devices_latest', { params });

      console.log(`📨 [DeviceService] Respuesta recibida:`, {
        success: !!response.data,
        itemsCount: response.data?.items?.length || 0,
        eventsCount: response.data?.events?.length || 0,
        newTimestamp: response.data?.time,
        responseSize: JSON.stringify(response.data || {}).length + ' chars',
      });

      if (!response.data) {
        throw new Error('Respuesta vacía del servidor');
      }

      const updatedDevices: UnifiedDevice[] = [];
      const deviceChanges: {
        id: number;
        name: string;
        oldLat: number;
        oldLng: number;
        newLat: number;
        newLng: number;
        moved: boolean;
      }[] = [];

      // Procesar dispositivos actualizados
      if (response.data.items && Array.isArray(response.data.items)) {
        response.data.items.forEach((deviceUpdate: Device) => {
          const existingDevice = this.devices.get(deviceUpdate.id);
          const group = existingDevice ? this.groups.get(existingDevice.group_id) : undefined;

          // Registrar cambios de coordenadas
          if (existingDevice) {
            const latChanged = Math.abs(existingDevice.lat - deviceUpdate.lat) > 0.0001;
            const lngChanged = Math.abs(existingDevice.lng - deviceUpdate.lng) > 0.0001;
            const hasPositionChanged = latChanged || lngChanged;

            if (hasPositionChanged) {
              deviceChanges.push({
                id: deviceUpdate.id,
                name: deviceUpdate.name,
                oldLat: existingDevice.lat,
                oldLng: existingDevice.lng,
                newLat: deviceUpdate.lat,
                newLng: deviceUpdate.lng,
                moved: hasPositionChanged,
              });
            }
          }

          const unifiedDevice = this.processLatestDeviceData(deviceUpdate, group);
          this.devices.set(unifiedDevice.id, unifiedDevice);
          updatedDevices.push(unifiedDevice);
        });
      }

      // Log de cambios de posición
      if (deviceChanges.length > 0) {
        console.log(
          `🏃 [DeviceService] Dispositivos que cambiaron de posición (${deviceChanges.length}):`,
          deviceChanges
        );
      } else {
        console.log(`🔒 [DeviceService] Ningún dispositivo cambió de posición`);
      }

      // Actualizar timestamp y métricas
      this.lastUpdateTimestamp = response.data.time || Math.floor(Date.now() / 1000);
      this.metrics = this.calculateMetrics();

      console.log(`📊 [DeviceService] Actualizaciones procesadas:`, {
        dispositivos: updatedDevices.length,
        eventos: response.data.events?.length || 0,
        timestamp: this.lastUpdateTimestamp,
        cambiosPosicion: deviceChanges.length,
      });

      return {
        updatedDevices,
        events: response.data.events || [],
        metrics: this.metrics,
        timestamp: this.lastUpdateTimestamp,
        success: true,
      };
    } catch (error) {
      console.error('❌ [DeviceService] Error obteniendo actualizaciones:', error);

      return {
        updatedDevices: [],
        events: [],
        metrics: this.metrics,
        timestamp: this.lastUpdateTimestamp,
        success: false,
        error: error instanceof Error ? error.message : 'Error desconocido',
      };
    }
  }

  // ==================== MÉTODOS DE ACCESO A DATOS ====================

  /**
   * Obtiene todos los dispositivos
   */
  getAllDevices(): UnifiedDevice[] {
    return Array.from(this.devices.values());
  }

  /**
   * Obtiene un dispositivo por ID
   */
  getDeviceById(id: number): UnifiedDevice | undefined {
    return this.devices.get(id);
  }

  /**
   * Obtiene dispositivos filtrados
   */
  getFilteredDevices(filters: DeviceFilters): UnifiedDevice[] {
    let devices = this.getAllDevices();

    if (filters.groupId) {
      devices = devices.filter((d) => d.group_id === filters.groupId);
    }

    if (filters.status) {
      devices = devices.filter((d) => {
        switch (filters.status) {
          case 'online':
            return d.isOnline;
          case 'offline':
            return !d.isOnline;
          case 'moving':
            return d.isMoving;
          case 'stopped':
            return !d.isMoving;
          default:
            return true;
        }
      });
    }

    if (filters.engineOn !== undefined) {
      devices = devices.filter((d) => d.isEngineOn === filters.engineOn);
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      devices = devices.filter(
        (d) =>
          d.name.toLowerCase().includes(searchLower) ||
          d.address?.toLowerCase().includes(searchLower) ||
          d.plate_number?.toLowerCase().includes(searchLower)
      );
    }

    return devices;
  }

  /**
   * Obtiene todos los grupos
   */
  getAllGroups(): DeviceGroup[] {
    return Array.from(this.groups.values());
  }

  /**
   * Obtiene métricas actuales
   */
  getMetrics(): DeviceMetrics {
    return { ...this.metrics };
  }

  /**
   * Verifica si el servicio está inicializado
   */
  getIsInitialized(): boolean {
    return this.isInitialized;
  }

  /**
   * Obtiene el timestamp de la última actualización
   */
  getLastUpdateTimestamp(): number {
    return this.lastUpdateTimestamp;
  }
  // ==================== MÉTODOS PRIVADOS DE PROCESAMIENTO ====================

  /**
   * Procesa un dispositivo de la carga inicial (/get_devices)
   */
  private processDeviceData(device: Device, group?: DeviceGroup): UnifiedDevice {
    return {
      ...device,
      // CRÍTICO: Asignar el group_id desde el DeviceGroup
      group_id: group?.id ?? device.group_id ?? 0,

      // Información del grupo
      group_title: group?.title || 'Sin grupo',

      // Procesar campos que ya vienen como arrays en /get_devices
      parsedSensors: Array.isArray(device.sensors)
        ? device.sensors
        : this.parseJsonField(device.sensors, []),

      parsedServices: Array.isArray(device.services)
        ? device.services
        : this.parseJsonField(device.services, []),

      parsedTail: Array.isArray(device.tail)
        ? device.tail.map(this.processTailPosition)
        : this.parseJsonField(device.tail, []).map(this.processTailPosition),

      // Estados calculados
      isMoving: this.calculateIsMoving(device),
      isEngineOn: this.calculateIsEngineOn(device),
      isOnline: this.calculateIsOnline(device),

      // Metadatos
      lastUpdate: new Date(),
      lastApiUpdate: Date.now(),
      _cached: true,
    };
  }

  /**
   * Procesa un dispositivo de actualizaciones (/get_devices_latest)
   */
  private processLatestDeviceData(device: Device, group?: DeviceGroup): UnifiedDevice {
    const parsedSensors = this.parseJsonField(device.sensors, []);
    const parsedServices = this.parseJsonField(device.services, []);
    const parsedTail = this.parseJsonField(device.tail, []).map(this.processTailPosition);

    // Preservar group_id del dispositivo existente en memoria si no viene en la actualización
    const existingDevice = this.devices.get(device.id);
    const finalGroupId = group?.id ?? existingDevice?.group_id ?? device.group_id ?? 0;
    const finalGroupTitle = group?.title ?? existingDevice?.group_title ?? 'Sin grupo';

    return {
      ...device,
      // CRÍTICO: Preservar información del grupo
      group_id: finalGroupId,
      group_title: finalGroupTitle,

      // Campos procesados
      parsedSensors,
      parsedServices,
      parsedTail,

      // Estados calculados
      isMoving: this.calculateIsMoving(device),
      isEngineOn: this.calculateIsEngineOn(device, parsedSensors),
      isOnline: this.calculateIsOnline(device),

      // Metadatos
      lastUpdate: new Date(),
      lastApiUpdate: Date.now(),
      _cached: true,
    };
  }

  /**
   * Procesa una posición del tail
   */
  private processTailPosition = (pos: any) => ({
    lat: typeof pos.lat === 'string' ? parseFloat(pos.lat) : pos.lat,
    lng: typeof pos.lng === 'string' ? parseFloat(pos.lng) : pos.lng,
    timestamp: pos.timestamp,
  });

  /**
   * Parsea un campo JSON string a objeto/array
   */
  private parseJsonField<T>(field: string | T, defaultValue: T): T {
    if (typeof field === 'string' && field.trim()) {
      try {
        return JSON.parse(field);
      } catch (error) {
        console.warn('Error parseando JSON:', field, error);
        return defaultValue;
      }
    }

    if (field !== null && field !== undefined && typeof field !== 'string') {
      return field as T;
    }

    return defaultValue;
  }

  /**
   * Calcula si el dispositivo se está moviendo
   */
  private calculateIsMoving(device: any): boolean {
    const speedThreshold = 0.5; // km/h
    const timeThreshold = 300; // 5 minutos en segundos

    // Si tiene velocidad > threshold, está en movimiento
    if (device.speed > speedThreshold) {
      return true;
    }

    // Si el timestamp de movimiento es reciente, considerar en movimiento
    if (device.moved_timestamp) {
      const now = Math.floor(Date.now() / 1000);
      const timeSinceLastMove = now - device.moved_timestamp;
      return timeSinceLastMove < timeThreshold;
    }

    return false;
  }

  /**
   * Calcula si el motor está encendido
   */
  private calculateIsEngineOn(device: any, sensors?: any[]): boolean {
    const deviceSensors = sensors || device.parsedSensors || [];

    if (Array.isArray(deviceSensors)) {
      // Buscar sensor de ignición/motor
      const engineSensor = deviceSensors.find(
        (s) =>
          s.type === 'engine' ||
          s.tag_name === 'ignition' ||
          s.name?.toLowerCase().includes('ignition') ||
          s.name?.toLowerCase().includes('engine')
      );

      if (engineSensor) {
        return Boolean(engineSensor.val || engineSensor.value);
      }
    }

    // Fallback: usar detección por velocidad
    return device.speed > 0;
  }

  /**
   * Calcula si el dispositivo está online
   */
  private calculateIsOnline(device: any): boolean {
    if (device.online === 'online' || device.online === true) {
      return true;
    }

    // Verificar si la última actualización es reciente (menos de 10 minutos)
    if (device.timestamp) {
      const now = Math.floor(Date.now() / 1000);
      const timeSinceLastUpdate = now - device.timestamp;
      return timeSinceLastUpdate < 600; // 10 minutos
    }

    return false;
  }

  /**
   * Calcula métricas de todos los dispositivos
   */
  private calculateMetrics(): DeviceMetrics {
    const devices = this.getAllDevices();
    const metrics: DeviceMetrics = {
      total: devices.length,
      online: 0,
      offline: 0,
      moving: 0,
      stopped: 0,
      withEngine: 0,
      withoutEngine: 0,
      byGroup: {},
      byStatus: {},
      lastUpdate: new Date(),
    };

    devices.forEach((device) => {
      // Estados básicos
      if (device.isOnline) metrics.online++;
      else metrics.offline++;

      if (device.isMoving) metrics.moving++;
      else metrics.stopped++;

      if (device.isEngineOn) metrics.withEngine++;
      else metrics.withoutEngine++;

      // Por grupo
      const groupTitle = device.group_title || 'Sin grupo';
      metrics.byGroup[groupTitle] = (metrics.byGroup[groupTitle] || 0) + 1;

      // Por estado específico
      let status = 'unknown';
      if (device.isMoving) status = 'moving';
      else if (device.isOnline) status = 'stopped';
      else status = 'offline';

      metrics.byStatus[status] = (metrics.byStatus[status] || 0) + 1;
    });

    return metrics;
  }

  // ==================== FUNCIONES DE MERGE (COMO GPSWOX) ====================

  /**
   * Merge inteligente de un dispositivo individual (como device.update() de GPSWox)
   * IMPORTANTE: Preserva campos parseados del dispositivo existente
   */
  mergeDevice(existing: UnifiedDevice, updated: UnifiedDevice): UnifiedDevice {
    // CRÍTICO: Si sensors/services vienen como string en updated, parsearlos
    let parsedSensorsToUse = existing.parsedSensors;
    let parsedServicesToUse = existing.parsedServices;

    // Si updated trae sensors como string, parsearlo
    if (typeof updated.sensors === 'string' && updated.sensors) {
      try {
        parsedSensorsToUse = JSON.parse(updated.sensors);
      } catch {
        // Si falla el parse, mantener el existente
        parsedSensorsToUse = existing.parsedSensors;
      }
    } else if (Array.isArray(updated.sensors)) {
      parsedSensorsToUse = updated.sensors as Sensor[];
    }

    // Si updated trae services como string, parsearlo
    if (typeof updated.services === 'string' && updated.services) {
      try {
        parsedServicesToUse = JSON.parse(updated.services);
      } catch {
        // Si falla el parse, mantener el existente
        parsedServicesToUse = existing.parsedServices;
      }
    } else if (Array.isArray(updated.services)) {
      parsedServicesToUse = updated.services as Service[];
    }

    // Usar Object.assign para merge como jQuery.extend() en GPSWox
    const merged: UnifiedDevice = {
      ...existing, // Datos base existentes
      ...updated, // Nuevos datos (sobrescriben si existen)

      // Campos especiales que requieren lógica específica
      lastUpdate: new Date(),
      lastApiUpdate: Date.now() / 1000,

      // CRÍTICO: Usar los parseados calculados arriba
      parsedSensors: parsedSensorsToUse,
      parsedServices: parsedServicesToUse,
      parsedTail: updated.parsedTail || existing.parsedTail,

      // Merge de objetos complejos
      device_data: {
        ...existing.device_data,
        ...updated.device_data,
      },

      driver_data: {
        ...existing.driver_data,
        ...updated.driver_data,
      },

      icon: {
        ...existing.icon,
        ...updated.icon,
      },

      icon_colors: {
        ...existing.icon_colors,
        ...updated.icon_colors,
      },
    };

    return merged;
  }

  /**
   * Verifica si un dispositivo cambió realmente (como updateListItem de GPSWox)
   */
  hasDeviceChanged(previous: UnifiedDevice, current: UnifiedDevice): boolean {
    // Campos críticos que indican cambios importantes
    const criticalFields = [
      'lat',
      'lng',
      'speed',
      'course',
      'online',
      'alarm',
      'timestamp',
      'power',
      'address',
      'time',
      'altitude',
    ];

    return criticalFields.some((field) => {
      const prevValue = (previous as any)[field];
      const currValue = (current as any)[field];
      return prevValue !== currValue;
    });
  }

  /**
   * Actualiza dispositivos en memoria usando merge (como devices.addMulti() de GPSWox)
   *
   * IMPORTANTE: Cuando los datos vienen del polling incremental (get_devices_latest),
   * SIEMPRE los actualizamos porque el servidor ya filtró los dispositivos con cambios.
   *
   * CRÍTICO: Después de actualizar, REGENERAMOS los grupos para que React detecte cambios.
   * Los dispositivos que llegan aquí YA VIENEN PROCESADOS con parsedSensors, parsedServices, etc.
   */
  updateDevicesInMemory(updatedDevices: UnifiedDevice[]): {
    hasChanges: boolean;
    changedDeviceIds: number[];
  } {
    let hasChanges = false;
    const changedDeviceIds: number[] = [];

    console.log(`🔄 [DeviceService] Evaluando ${updatedDevices.length} dispositivos para merge...`);

    updatedDevices.forEach((updatedDevice) => {
      const existingDevice = this.devices.get(updatedDevice.id);

      if (existingDevice) {
        // CRÍTICO: Si el dispositivo ya viene con parsedSensors/parsedServices (desde processLatestDeviceData),
        // NO hacer merge que sobrescribiría estos campos. Simplemente usar el updated directamente.
        const shouldUseDirect = updatedDevice.parsedSensors !== undefined || updatedDevice._cached;

        const finalDevice = shouldUseDirect
          ? updatedDevice // Ya viene completo desde processLatestDeviceData
          : this.mergeDevice(existingDevice, updatedDevice); // Merge tradicional si viene sin procesar

        console.log(
          `📝 [DeviceService] Actualizando dispositivo ${updatedDevice.id} (${updatedDevice.name}):`,
          {
            tipo: shouldUseDirect ? 'Directo (ya procesado)' : 'Merge tradicional',
            antes: {
              lat: existingDevice.lat,
              lng: existingDevice.lng,
              speed: existingDevice.speed,
              online: existingDevice.online,
              timestamp: existingDevice.timestamp,
            },
            después: {
              lat: finalDevice.lat,
              lng: finalDevice.lng,
              speed: finalDevice.speed,
              online: finalDevice.online,
              timestamp: finalDevice.timestamp,
            },
            tieneParsedSensors: !!finalDevice.parsedSensors,
            parsedSensorsLength: finalDevice.parsedSensors?.length,
          }
        );

        // CRÍTICO: Guardar directamente sin spread para preservar TODOS los campos incluyendo arrays
        // El spread operator puede causar problemas con referencias de arrays
        this.devices.set(updatedDevice.id, finalDevice);
        hasChanges = true;
        changedDeviceIds.push(updatedDevice.id);
      } else {
        // Dispositivo nuevo - agregarlo
        console.log(
          `🆕 [DeviceService] Nuevo dispositivo agregado: ${updatedDevice.id} (${updatedDevice.name})`
        );
        this.devices.set(updatedDevice.id, {
          ...updatedDevice,
          lastUpdate: new Date(),
          lastApiUpdate: Date.now() / 1000,
        });
        hasChanges = true;
        changedDeviceIds.push(updatedDevice.id);
      }
    });

    // CRÍTICO: Si hubo cambios, REGENERAR los grupos con nuevas referencias
    if (hasChanges) {
      this.lastUpdateTimestamp = Date.now();
      this.rebuildGroups();
      console.log('🔄 [DeviceService] Grupos regenerados con nuevas referencias');
    }

    return { hasChanges, changedDeviceIds };
  }

  /**
   * Regenera los grupos desde los dispositivos actuales
   * CRÍTICO: Crea nuevos objetos DeviceGroup para que React detecte cambios
   * IMPORTANTE: Hace copia profunda de arrays para preservar parsedSensors, parsedServices, etc.
   */
  private rebuildGroups(): void {
    // Crear mapa temporal de grupos
    const groupsMap = new Map<number, DeviceGroup>();

    // Agrupar dispositivos por group_id
    this.devices.forEach((device) => {
      const groupId = device.group_id || 0;

      if (!groupsMap.has(groupId)) {
        // Crear nuevo grupo con nueva referencia
        groupsMap.set(groupId, {
          id: groupId,
          title: device.group_title || 'Sin grupo',
          items: [],
        });
      }

      // CRÍTICO: Copiar el dispositivo preservando TODOS los campos, especialmente arrays
      // No usar { ...device } porque pierde referencias de arrays
      const deviceCopy = {
        ...device,
        // Copiar arrays explícitamente para preservar referencias
        parsedSensors: device.parsedSensors,
        parsedServices: device.parsedServices,
        parsedTail: device.parsedTail,
        sensors: device.sensors,
        services: device.services,
        tail: device.tail,
        icon_colors: device.icon_colors,
        driver_data: device.driver_data,
        device_data: device.device_data,
      };

      // Agregar dispositivo al grupo
      const group = groupsMap.get(groupId)!;
      group.items = [...(group.items || []), deviceCopy];
    });

    // Reemplazar grupos antiguos con los nuevos
    this.groups.clear();
    groupsMap.forEach((group, id) => {
      this.groups.set(id, group);
    });
  }
}

// ==================== INSTANCIA SINGLETON ====================

const deviceServiceInstance = DeviceService.getInstance();

// ==================== API PÚBLICA ====================

/**
 * Todas las operaciones sobre dispositivos (Device)
 */
export const deviceService = {
  // Métodos principales del servicio unificado
  loadAllDevices: () => deviceServiceInstance.loadAllDevices(),
  getDeviceUpdates: (timestamp?: number) => deviceServiceInstance.getDeviceUpdates(timestamp),
  getAllDevices: () => deviceServiceInstance.getAllDevices(),
  getDeviceById: (id: number) => deviceServiceInstance.getDeviceById(id),
  getFilteredDevices: (filters: DeviceFilters) => deviceServiceInstance.getFilteredDevices(filters),
  getAllGroups: () => deviceServiceInstance.getAllGroups(),
  getMetrics: () => deviceServiceInstance.getMetrics(),
  getIsInitialized: () => deviceServiceInstance.getIsInitialized(),
  getLastUpdateTimestamp: () => deviceServiceInstance.getLastUpdateTimestamp(),

  // Métodos de merge para optimización
  mergeDevice: (existing: UnifiedDevice, updated: UnifiedDevice) =>
    deviceServiceInstance.mergeDevice(existing, updated),
  hasDeviceChanged: (previous: UnifiedDevice, current: UnifiedDevice) =>
    deviceServiceInstance.hasDeviceChanged(previous, current),
  updateDevicesInMemory: (updatedDevices: UnifiedDevice[]) =>
    deviceServiceInstance.updateDevicesInMemory(updatedDevices),

  // Métodos de compatibilidad con API anterior
  /**
   * GET /get_devices
   * Listado paginado de flotas/unidades
   */
  listDevices: (
    params: {
      s?: string;
      limit?: number;
      page?: number;
      id?: string;
      imei?: string;
      sim_number?: string;
      msisdn?: string;
      vin?: string;
      plate_number?: string;
      registration_number?: string;
      object_owner?: string;
      device_model?: string;
      group_id?: string;
    } = {}
  ) => api.get<DeviceGroup[]>('/get_devices', { params }),

  /**
   * GET /get_devices con filtro por ID específico
   * Obtiene datos de un dispositivo específico
   */
  getDeviceByIdLegacy: (deviceId: number) =>
    api.get<DeviceGroup[]>('/get_devices', {
      params: { id: deviceId.toString() },
    }),

  /**
   * GET /get_devices_latest
   * Devuelve solo dispositivos actualizados desde `time`
   */
  getDevicesLatest: (
    params: {
      time?: string;
      'filters[id]'?: number;
      'filters[imei]'?: string;
      'filters[sim_number]'?: string;
      'filters[msisdn]'?: string;
      'filters[vin]'?: string;
      'filters[plate_number]'?: string;
      'filters[registration_number]'?: string;
      'filters[object_owner]'?: string;
      'filters[device_model]'?: string;
      'filters[group_id]'?: number;
    } = {}
  ) =>
    api.get<{
      status: number;
      data: Device[];
      time: number;
      version: string;
    }>('/get_devices_latest', { params }),

  /**
   * GET /add_device_data
   * Datos necesarios para crear un dispositivo (grupos, íconos, sensores…)
   */
  getAddDeviceData: () => api.get<any>('/add_device_data'),

  /**
   * POST /add_device
   * Crea un nuevo dispositivo
   */
  addDevice: (body: any) => api.post<any>('/add_device', body),

  /**
   * GET /edit_device_data
   * Datos para editar un dispositivo existente
   */
  getEditDeviceData: (device_id: string) =>
    api.get<any>('/edit_device_data', { params: { device_id } }),

  /**
   * POST /edit_device
   * Actualiza un dispositivo
   */
  editDevice: (body: any) => api.post<any>('/edit_device', body),

  /**
   * GET /destroy_device
   * Elimina un dispositivo
   */
  destroyDevice: (device_id: string) => api.get<any>('/destroy_device', { params: { device_id } }),

  /**
   * GET /change_active_device
   * Activa/desactiva uno o varios dispositivos
   */
  changeActiveDevice: (params: { id: string | string[]; active: string }) =>
    api.get<{ status: number }>('/change_active_device', { params }),

  /**
   * GET /get_device_groups_list
   * Lista de grupos de dispositivos
   */
  listDeviceGroups: () =>
    api.get<{
      status: number;
      data: Group[];
    }>('/get_device_groups_list'),

  /**
   * POST /create_device_group
   * Crea un nuevo grupo
   */
  createDeviceGroup: (body: { name: string }) =>
    api.post<{
      status: number;
      id: number;
      data: Group;
    }>('/create_device_group', body),

  /**
   * PUT /update_device_group
   * Actualiza un grupo existente
   */
  updateDeviceGroup: (body: { id: number; name: string }) =>
    api.put<{
      status: number;
      data: Group;
    }>('/update_device_group', body),

  // ==================== FUNCIONES ESPECÍFICAS PARA EL MAPA (COMPATIBILIDAD) ====================

  /**
   * Carga inicial de todos los dispositivos para el mapa
   * Usa el nuevo sistema unificado
   */
  loadMapDevices: async (): Promise<UnifiedDevice[]> => {
    const result = await deviceServiceInstance.loadAllDevices();
    if (result.success) {
      return result.devices;
    }
    throw new Error(result.error || 'Error cargando dispositivos del mapa');
  },

  /**
   * Obtiene actualizaciones de dispositivos para el mapa
   * Usa el nuevo sistema unificado
   */
  getMapDeviceUpdates: async (
    lastTimestamp: number
  ): Promise<{
    devices: UnifiedDevice[];
    events: any[];
    timestamp: number;
  }> => {
    const result = await deviceServiceInstance.getDeviceUpdates(lastTimestamp);
    if (result.success) {
      return {
        devices: result.updatedDevices,
        events: result.events,
        timestamp: result.timestamp,
      };
    }
    throw new Error(result.error || 'Error obteniendo actualizaciones del mapa');
  },

  // ==================== FUNCIONES DE MERGE (COMO GPSWOX) ====================

  /**
   * Merge de dispositivos como en GPSWox devices.addMulti()
   * Combina datos existentes con actualizaciones sin perder información
   */
  mergeDevices: (
    existingDevices: UnifiedDevice[],
    updatedDevices: UnifiedDevice[]
  ): {
    mergedDevices: UnifiedDevice[];
    hasChanges: boolean;
    changedDeviceIds: number[];
  } => {
    let hasChanges = false;
    const changedDeviceIds: number[] = [];

    // Crear mapa de dispositivos existentes para búsqueda rápida
    const deviceMap = new Map<number, UnifiedDevice>();
    existingDevices.forEach((device) => {
      deviceMap.set(device.id, device);
    });

    // Procesar actualizaciones
    updatedDevices.forEach((updatedDevice) => {
      const existingDevice = deviceMap.get(updatedDevice.id);

      if (existingDevice) {
        // MERGE: Combinar datos como en GPSWox device.update()
        const mergedDevice = deviceServiceInstance.mergeDevice(existingDevice, updatedDevice);

        // Verificar si hubo cambios reales
        if (deviceServiceInstance.hasDeviceChanged(existingDevice, mergedDevice)) {
          deviceMap.set(updatedDevice.id, mergedDevice);
          hasChanges = true;
          changedDeviceIds.push(updatedDevice.id);
        }
      } else {
        // Dispositivo nuevo
        deviceMap.set(updatedDevice.id, {
          ...updatedDevice,
          lastUpdate: new Date(),
          lastApiUpdate: Date.now() / 1000,
        });
        hasChanges = true;
        changedDeviceIds.push(updatedDevice.id);
      }
    });

    return {
      mergedDevices: Array.from(deviceMap.values()),
      hasChanges,
      changedDeviceIds,
    };
  },
};

// Exportar también la instancia directa para uso avanzado
export { deviceServiceInstance };

// Alias para compatibilidad completa
export const unifiedDeviceService = deviceService;
export type MapDeviceData = UnifiedDevice;

export default deviceService;
