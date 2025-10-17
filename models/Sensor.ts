/**
 * Interfaz para el modelo de Sensor que devuelve la API
 */
export interface Sensor {
  id: number;
  type: string;
  name: string;
  show_in_popup: number;
  value: string;
  val: any;
  scale_value: number | null;
  tag_name?: string | null;
}

/**
 * Configuración para calibración de sensores
 */
export interface SensorCalibration {
  sensorId: string;
  calibrationPoints: CalibrationPoint[];
}

/**
 * Punto de calibración
 */
export interface CalibrationPoint {
  rawValue: number;
  actualValue: number;
}
