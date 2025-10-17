import { AppState, AppStateStatus } from 'react-native';
import { UnifiedDevice } from '../models/Device';

export interface PollingConfig {
  checkFrequency: number;
  offlineTimeout: number;
  maxRetries: number;
  retryDelay: number;
}

export interface PollingState {
  isActive: boolean;
  isPaused: boolean;
  isLoading: boolean;
  lastTimestamp: number;
  retryCount: number;
  lastSuccessTime: number;
  error: Error | null;
  totalRequests: number;
  failedRequests: number;
}

export interface PollingCallbacks {
  onDevicesUpdated?: (devices: UnifiedDevice[]) => void;
  onError?: (error: Error) => void;
  onStateChange?: (state: PollingState) => void;
  onTimestampUpdate?: (timestamp: number) => void;
}

class PollingService {
  private static instance: PollingService;

  private config: PollingConfig = {
    checkFrequency: 10,
    offlineTimeout: 60,
    maxRetries: 3,
    retryDelay: 1000,
  };

  private state: PollingState = {
    isActive: false,
    isPaused: false,
    isLoading: false,
    lastTimestamp: 0,
    retryCount: 0,
    lastSuccessTime: 0,
    error: null,
    totalRequests: 0,
    failedRequests: 0,
  };

  private callbacks: PollingCallbacks = {};
  private checkTimeout: ReturnType<typeof setTimeout> | null = null;
  private appStateSubscription: any = null;

  private constructor() {
    this.setupAppStateListener();
  }

  static getInstance(): PollingService {
    if (!PollingService.instance) {
      PollingService.instance = new PollingService();
    }
    return PollingService.instance;
  }

  configure(config: Partial<PollingConfig>): void {
    this.config = { ...this.config, ...config };
    console.log('🔧 [PollingService] Configuración actualizada:', this.config);
  }

  setCallbacks(callbacks: PollingCallbacks): void {
    this.callbacks = { ...this.callbacks, ...callbacks };
  }

  start(): void {
    if (this.state.isActive) {
      console.log('⚠️ [PollingService] Ya está activo');
      return;
    }

    console.log(
      '🚀 [PollingService] Iniciando polling cada',
      this.config.checkFrequency,
      'segundos'
    );
    this.state.isActive = true;
    this.state.isPaused = false;
    this.state.retryCount = 0;
    this.state.error = null;

    this.notifyStateChange();
    this.scheduleNextCheck();
  }

  stop(): void {
    console.log('🛑 [PollingService] Deteniendo polling');
    this.state.isActive = false;
    this.state.isPaused = false;

    if (this.checkTimeout) {
      clearTimeout(this.checkTimeout);
      this.checkTimeout = null;
    }

    this.notifyStateChange();
  }

  pause(): void {
    if (!this.state.isActive) return;
    console.log('⏸️ [PollingService] Pausando polling');
    this.state.isPaused = true;

    if (this.checkTimeout) {
      clearTimeout(this.checkTimeout);
      this.checkTimeout = null;
    }

    this.notifyStateChange();
  }

  resume(): void {
    if (!this.state.isActive || !this.state.isPaused) return;
    console.log('▶️ [PollingService] Reanudando polling');
    this.state.isPaused = false;
    this.scheduleNextCheck();
    this.notifyStateChange();
  }

  forceUpdate(): Promise<boolean> {
    console.log('🔄 [PollingService] Forzando actualización');
    return this.performCheck();
  }

  private scheduleNextCheck(): void {
    if (!this.state.isActive || this.state.isPaused) return;
    const delay = this.config.checkFrequency * 1000;
    this.checkTimeout = setTimeout(() => this.performCheck(), delay);
  }

  private async performCheck(): Promise<boolean> {
    if (this.state.isLoading) return false;

    this.state.isLoading = true;
    this.state.totalRequests++;
    this.notifyStateChange();

    try {
      const response = await this.checkDevicesLatest();

      if (response.success) {
        this.state.lastTimestamp = response.timestamp;
        this.state.lastSuccessTime = Date.now();
        this.state.retryCount = 0;
        this.state.error = null;

        if (response.devices.length > 0) {
          console.log(`✅ [PollingService] Actualización: ${response.devices.length} dispositivos`);
          this.callbacks.onDevicesUpdated?.(response.devices);
        } else {
          console.log('⚪ [PollingService] Sin cambios en dispositivos');
        }

        this.callbacks.onTimestampUpdate?.(response.timestamp);
      }

      this.scheduleNextCheck();
      return true;
    } catch (error) {
      console.error('❌ [PollingService] Error:', error);
      this.handleError(error);
      return false;
    } finally {
      this.state.isLoading = false;
      this.notifyStateChange();
    }
  }

  private async checkDevicesLatest() {
    // IMPORTANTE: Usar deviceService que maneja el timestamp correctamente
    const { deviceService } = await import('./deviceService');

    console.log('🔍 [PollingService] Delegando a deviceService.getDeviceUpdates()');

    const result = await deviceService.getDeviceUpdates();

    console.log('📊 [PollingService] Respuesta get_devices_latest:', {
      totalItems: result.updatedDevices?.length || 0,
      events: result.events?.length || 0,
      timestamp: result.timestamp,
      lastTimestamp: this.state.lastTimestamp,
    });

    // Mostrar qué dispositivos se van a actualizar
    if (result.updatedDevices && result.updatedDevices.length > 0) {
      console.log('🔄 [PollingService] Dispositivos que se actualizarán:');
      result.updatedDevices.forEach((device, index) => {
        console.log(
          `  ${index + 1}. ${device.name} (ID: ${device.id}) - Lat: ${device.lat}, Lng: ${device.lng}, Speed: ${device.speed}km/h, Online: ${device.online}`
        );
      });
    } else {
      console.log('⚪ [PollingService] No hay dispositivos para actualizar');
    }

    return {
      success: true,
      devices: result.updatedDevices,
      events: result.events || [],
      timestamp: result.timestamp,
    };
  }

  private handleError(error: any): void {
    this.state.failedRequests++;
    this.state.retryCount++;
    this.state.error = error instanceof Error ? error : new Error('Error desconocido');
    this.callbacks.onError?.(this.state.error);

    if (this.state.retryCount < this.config.maxRetries) {
      const retryDelay = this.config.retryDelay * Math.pow(2, this.state.retryCount - 1);
      console.log(`🔄 [PollingService] Reintentando en ${retryDelay}ms`);
      setTimeout(() => this.performCheck(), retryDelay);
    } else {
      console.error('💥 [PollingService] Máximo de reintentos alcanzado');
      this.stop();
    }
  }

  private setupAppStateListener(): void {
    this.appStateSubscription = AppState.addEventListener(
      'change',
      this.handleAppStateChange.bind(this)
    );
  }

  private handleAppStateChange(nextAppState: AppStateStatus): void {
    if (nextAppState === 'background') {
      this.pause();
    } else if (nextAppState === 'active') {
      this.resume();
    }
  }

  private notifyStateChange(): void {
    this.callbacks.onStateChange?.(this.state);
  }

  getCurrentState(): PollingState {
    return { ...this.state };
  }

  getConfig(): PollingConfig {
    return { ...this.config };
  }

  getMetrics() {
    return {
      totalRequests: this.state.totalRequests,
      failedRequests: this.state.failedRequests,
      successRate:
        this.state.totalRequests > 0
          ? (
              ((this.state.totalRequests - this.state.failedRequests) / this.state.totalRequests) *
              100
            ).toFixed(2) + '%'
          : '0%',
      lastSuccessTime: this.state.lastSuccessTime,
      currentRetryCount: this.state.retryCount,
      isActive: this.state.isActive,
      isPaused: this.state.isPaused,
      lastTimestamp: this.state.lastTimestamp,
    };
  }

  destroy(): void {
    this.stop();
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
    }
  }
}

export const pollingService = PollingService.getInstance();
export default pollingService;
