import React from 'react';
import { Polyline } from 'react-native-maps';
import type { UnifiedDevice } from '../../models/Device';

interface DeviceTrailsProps {
  devices: UnifiedDevice[];
  showTrails: boolean;
  mapZoom: number;
}

export const DeviceTrails = React.memo(({ devices, showTrails, mapZoom }: DeviceTrailsProps) => {
  if (!showTrails || mapZoom < 12) {
    return null;
  }

  /**
   * Procesa el tail para convertirlo en coordenadas usando los datos parseados
   */
  const processDeviceTail = (device: UnifiedDevice) => {
    // Si hay datos parseados, usarlos directamente
    if (device.parsedTail && Array.isArray(device.parsedTail)) {
      return device.parsedTail
        .map((point: any) => ({
          latitude: point.lat,
          longitude: point.lng,
        }))
        .filter((coord: any) => coord.latitude !== 0 && coord.longitude !== 0);
    }

    // Si no hay datos parseados, retornar array vacío
    return [];
  };

  /**
   * Obtiene el color del rastro según el estado del dispositivo
   */
  const getTrailColor = (device: UnifiedDevice): string => {
    // Priorizar tail_color del device_data (como en GPSWox)
    if (device.device_data?.tail_color) {
      return device.device_data.tail_color;
    }

    // Color basado en estado como fallback
    if (device.alarm > 0) return '#FF0000'; // Rojo para alarmas

    switch (device.online) {
      case 'online':
        return device.speed > 0 ? '#00FF00' : '#FFA500'; // Verde si se mueve, naranja si está parado
      case 'offline':
        return '#FF6B6B'; // Rojo suave para offline
      case 'ack':
        return '#FFE066'; // Amarillo para ack
      default:
        return '#95A5A6'; // Gris por defecto
    }
  };

  return (
    <>
      {devices.map((device) => {
        const coordinates = processDeviceTail(device);

        if (coordinates.length < 2) return null;

        return (
          <Polyline
            key={`trail-${device.id}`}
            coordinates={coordinates}
            strokeColor={getTrailColor(device)}
            strokeWidth={3}
            lineDashPattern={[5, 5]}
            lineJoin="round"
            lineCap="round"
          />
        );
      })}
    </>
  );
});

DeviceTrails.displayName = 'DeviceTrails';
