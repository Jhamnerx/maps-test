import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { UnifiedDevice } from '../../models/Device';
import { ServiceService, DeviceService } from '../../services/serviceService';
import config from '../../config';
import ServicesModal from './ServicesModal';
import { useDeviceStatusComplete } from '../../utils/deviceHelpers';

interface DeviceCardProps {
  device: UnifiedDevice;
  onPress?: () => void;
}

export default function DeviceCard({ device, onPress }: DeviceCardProps) {
  const getDeviceStatusComplete = useDeviceStatusComplete();
  const [showServicesModal, setShowServicesModal] = useState(false);
  const [services, setServices] = useState<DeviceService[]>([]);
  const [loadingServices, setLoadingServices] = useState(false);

  // Obtener estado completo del dispositivo usando el helper
  const deviceStatus = getDeviceStatusComplete(device);

  // Mapear color hexadecimal del estado a clases de Tailwind
  const getStatusClasses = () => {
    const statusColor = deviceStatus.status_color.toLowerCase();

    // Mapeo basado en el color hexadecimal del helper
    if (statusColor.includes('#10b981')) {
      // Verde - En movimiento
      return { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200' };
    }
    if (statusColor.includes('#6b7280')) {
      // Gris - Detenido
      return { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200' };
    }
    if (statusColor.includes('#f59e0b')) {
      // Amarillo - Offline
      return { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-200' };
    }
    if (statusColor.includes('#f97316')) {
      // Naranja - Motor encendido
      return { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200' };
    }
    if (statusColor.includes('#ef4444')) {
      // Rojo - Exceso de velocidad
      return { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200' };
    }
    if (statusColor.includes('#000000')) {
      // Negro - Bloqueado
      return { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200' };
    }
    if (statusColor.includes('#ffffff')) {
      // Blanco - Desconectado
      return { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-300' };
    }
    if (statusColor.includes('#3b82f6')) {
      // Azul
      return { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200' };
    }
    if (statusColor.includes('#8b5cf6')) {
      // Púrpura
      return { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-200' };
    }
    if (statusColor.includes('#ec4899')) {
      // Rosa
      return { bg: 'bg-pink-100', text: 'text-pink-700', border: 'border-pink-200' };
    }

    // Default para colores no mapeados
    return { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200' };
  };

  const statusClasses = getStatusClasses();

  // Cargar servicios reales cuando se abre la modal
  const loadServices = async () => {
    setLoadingServices(true);
    try {
      const response = await ServiceService.getDeviceServices(device.id);
      setServices(response.data || []);
    } catch (error) {
      console.error('Error loading services:', error);
      // Fallback a los servicios del device si falla la API
      setServices([]);
    } finally {
      setLoadingServices(false);
    }
  };

  const handleOpenServicesModal = () => {
    setShowServicesModal(true);
    loadServices();
  };

  // Calcular distancia total (odometro si existe, sino total_distance)
  const getDistance = () => {
    const odometerSensor = device.parsedSensors?.find((sensor) => sensor.type === 'odometer');
    if (odometerSensor && odometerSensor.value) {
      return `${odometerSensor.value}`;
    }
    if (device.odometro_final && device.odometro_final !== 'N / A') {
      return `${device.odometro_final} ${device.unit_of_distance}`;
    }
    return `${device.total_distance} ${device.unit_of_distance}`;
  };

  // Formatear duración de parada usando acktimestamp
  const formatStopDuration = () => {
    if (device.stop_duration && device.stop_duration !== '-') {
      return device.stop_duration;
    }
    return 'En movimiento';
  };

  // Formatear dirección/curso
  const getCourseDirection = () => {
    const course = device.course;
    if (course >= 0 && course < 45) return 'N';
    if (course >= 45 && course < 135) return 'E';
    if (course >= 135 && course < 225) return 'S';
    if (course >= 225 && course < 315) return 'O';
    return 'N';
  };

  return (
    <>
      <View
        className="mx-2 mb-3 rounded-xl border border-slate-400 bg-white p-4 shadow-md"
        style={{ elevation: 4 }}>
        {/* Parte superior clickeable - Información del dispositivo */}
        <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
          {/* ID y nombre centrado como título */}
          <View className="mb-4 items-center">
            <Text className="text-center text-sm font-bold text-slate-800" numberOfLines={1}>
              {device.id}.{device.name}
            </Text>
          </View>

          {/* Layout de 3 columnas */}
          <View className="flex-row items-center">
            {/* Columna 1: Imagen del dispositivo - más pequeña */}
            <View className="mr-3 h-16 w-16 items-center justify-center">
              {device.icon?.path ? (
                <Image
                  source={{ uri: `${config.defaultServer}/${device.icon.path}` }}
                  className="h-12 w-12"
                  resizeMode="contain"
                />
              ) : (
                <View className="h-12 w-12 items-center justify-center rounded-lg bg-blue-600">
                  <Ionicons name="car" size={20} color="white" />
                </View>
              )}
            </View>

            {/* Columna 2: Información básica con formato icono + título */}
            <View className="mr-3 flex-1">
              {/* Tiempo online */}
              <View className="mb-2 flex-row items-center">
                <Ionicons name="time-outline" size={14} color="#64748b" />
                <Text className="ml-2 text-xs font-semibold text-slate-600">Online:</Text>
                <Text className="ml-1 text-xs text-slate-800">{device.time}</Text>
              </View>

              {/* Duración de parada */}
              <View className="mb-2 flex-row items-center">
                <Ionicons name="pause-circle-outline" size={14} color="#64748b" />
                <Text className="ml-2 text-xs font-semibold text-slate-600">
                  Duración de Parada:
                </Text>
                <Text className="ml-1 text-xs text-slate-800">{formatStopDuration()}</Text>
              </View>

              {/* Distancia total */}
              <View className="mb-2 flex-row items-center">
                <Ionicons name="speedometer-outline" size={14} color="#64748b" />
                <Text className="ml-2 text-xs font-semibold text-slate-600">Distancia Total:</Text>
                <Text className="ml-1 text-xs text-slate-800">{getDistance()}</Text>
              </View>

              {/* Dirección */}
              <View className="flex-row items-center">
                <Ionicons name="navigate-outline" size={14} color="#64748b" />
                <Text className="ml-2 text-xs font-semibold text-slate-600">Se dirige al:</Text>
                <Text className="ml-1 text-xs text-slate-800">
                  {getCourseDirection()} ({device.course}°)
                </Text>
              </View>
            </View>

            {/* Columna 3: Velocidad más compacta */}
            <View
              className={`h-16 w-16 items-center justify-center rounded-xl border ${statusClasses.border} ${statusClasses.bg} shadow-sm`}>
              <Text className={`text-lg font-bold ${statusClasses.text}`}>{device.speed}</Text>
              <Text className={`text-xs font-medium ${statusClasses.text}`}>km/h</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Sensores en línea horizontal deslizable*/}
        {device.parsedSensors && device.parsedSensors.length > 0 && (
          <View className="mt-4">
            <Text className="mb-2 text-sm font-medium text-slate-700">
              Sensores ({device.parsedSensors.length})
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
              {device.parsedSensors.map((sensor, index) => (
                <View
                  key={index}
                  className="mr-3 min-w-32 rounded-lg border border-slate-200 bg-slate-50 p-2">
                  <Text className="text-xs font-semibold text-slate-700" numberOfLines={1}>
                    {sensor.name || sensor.type}
                  </Text>
                  <Text className="mt-1 text-sm font-medium text-blue-600" numberOfLines={1}>
                    {sensor.value}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Botón de servicios */}
        {device.services && device.services.length > 0 && (
          <TouchableOpacity
            onPress={handleOpenServicesModal}
            className="mt-3 flex-row items-center justify-between rounded-lg border border-blue-200 bg-blue-50 p-3">
            <View className="flex-row items-center">
              <Ionicons name="construct" size={20} color="#2563eb" />
              <Text className="ml-2 text-sm font-medium text-blue-700">
                Servicios ({device.services.length})
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#2563eb" />
          </TouchableOpacity>
        )}

        {/* Estado y última conexión - NO clickeable */}
        <View className="mt-3 flex-row items-center justify-between border-t border-slate-200 pt-3">
          <View className="flex-row items-center">
            <View
              className={`mr-2 h-3 w-3 rounded-full`}
              style={{ backgroundColor: deviceStatus.status_color }}
            />
            <Text className="text-sm font-medium capitalize text-slate-700">
              {deviceStatus.status_text}
            </Text>
          </View>
          <Text className="text-xs text-slate-500">Últ. Conexión: {device.time}</Text>
        </View>

        {/* Dirección física si existe - NO clickeable */}
        {device.address && device.address !== '-' && (
          <View className="mt-2">
            <Text className="text-xs text-slate-600">Ubicación:</Text>
            <Text className="text-sm text-slate-800" numberOfLines={2}>
              {device.address}
            </Text>
          </View>
        )}
      </View>

      {/* Modal de servicios */}
      <ServicesModal
        visible={showServicesModal}
        onClose={() => setShowServicesModal(false)}
        device={device}
        services={services}
        loadingServices={loadingServices}
      />
    </>
  );
}
