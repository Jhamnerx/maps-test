import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { useDeviceIcon } from '../../hooks/useDeviceIcon';
import type { Device } from '../../models/Polling';
import config from '../../config';

interface DeviceMarkerProps {
  device: Device;
  isSelected?: boolean;
  showName?: boolean;
  onPress?: (device: Device) => void;
}

export function DeviceMarker({
  device,
  isSelected = false,
  showName = true,
  onPress,
}: DeviceMarkerProps) {
  // URL del icono del dispositivo con fallback
  const iconUrl = device.icon?.path
    ? `${config.defaultServer}/${device.icon.path}`
    : 'https://plataforma.talentustechnology.com/images/device_icons/rotating/6.png';

  const fallbackUrl =
    'https://plataforma.talentustechnology.com/images/device_icons/rotating/6.png';

  // Hook para descargar y convertir el ícono a base64 (similar a Flutter)
  const { base64Icon, isLoading } = useDeviceIcon(iconUrl, fallbackUrl);

  // Estado para forzar re-render cuando la imagen esté lista
  const [imageLoaded, setImageLoaded] = React.useState(false);
  const [hasError, setHasError] = React.useState(false);

  // Resetear estados cuando cambie la imagen
  React.useEffect(() => {
    setImageLoaded(false);
    setHasError(false);
  }, [base64Icon]);

  // Asegurar que las coordenadas sean números válidos
  const latitude = parseFloat(String(device.lat || 0));
  const longitude = parseFloat(String(device.lng || 0));

  // Obtener color del estado del dispositivo
  const getStatusColor = () => {
    if (device.alarm > 0) return '#ef4444'; // Rojo para alarmas

    switch (device.online) {
      case 'online':
        return device.speed > 0 ? '#22c55e' : '#f59e0b'; // Verde si se mueve, amarillo si está parado
      case 'offline':
        return '#ef4444'; // Rojo para offline
      case 'ack':
        return '#eab308'; // Amarillo para ack
      default:
        return '#6b7280'; // Gris por defecto
    }
  };

  // Validar que las coordenadas sean válidas
  if (isNaN(latitude) || isNaN(longitude) || latitude === 0 || longitude === 0) {
    console.warn(`Coordenadas inválidas para dispositivo ${device.name}:`, {
      lat: device.lat,
      lng: device.lng,
    });
    return null; // No renderizar el marcador si las coordenadas son inválidas
  }
  console.log(`Device ${device.name}:`, {
    base64Icon: base64Icon ? `${base64Icon.substring(0, 50)}...` : 'null',
    isLoading,
    imageLoaded,
    hasError,
    shouldShowImage: base64Icon && !isLoading && !hasError,
  });

  return (
    <Marker
      key={`${device.id}-${base64Icon ? 'loaded' : 'loading'}`} // Clave única para forzar re-render
      coordinate={{ latitude, longitude }}
      onPress={() => onPress?.(device)}>
      <View>
        {base64Icon && !isLoading && !hasError ? (
          <Image
            source={{ uri: base64Icon }}
            style={[styles.deviceIcon, isSelected && { transform: [{ scale: 1.2 }] }]}
            resizeMode="contain"
            onError={(errorEvent) => {
              console.error(
                `❌ Error cargando imagen para ${device.name}:`,
                errorEvent.nativeEvent
              );
              setHasError(true);
              setImageLoaded(false);
            }}
            onLoad={() => {
              console.log(`✅ Imagen base64 cargada para ${device.name}`);
              setImageLoaded(true);
              setHasError(false);
            }}
          />
        ) : (
          // Fallback mientras carga o si hay error
          <View style={[styles.fallbackMarker, { backgroundColor: '#060b34' }]}>
            <Ionicons name="car" size={20} color="white" />
            {isLoading && (
              <View style={styles.loadingIndicator}>
                <View style={styles.loadingDot} />
              </View>
            )}
          </View>
        )}

        {/* Nombre del dispositivo si está habilitado */}
        {showName && (
          <View style={styles.deviceNameContainer}>
            {/* Indicador de color de estado */}
            <View style={[styles.statusColorIndicator, { backgroundColor: getStatusColor() }]} />
            <Text style={styles.deviceNameText} numberOfLines={1}>
              {device.name}
            </Text>
          </View>
        )}
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  deviceIcon: {
    width: 48,
    height: 48,
  },
  fallbackMarker: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  loadingIndicator: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3b82f6',
  },
  loadingDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'white',
    position: 'absolute',
    top: 2,
    left: 2,
  },
  deviceNameContainer: {
    position: 'absolute',
    height: 24,
    top: 45,
    left: -100,
    right: -100,
    backgroundColor: 'white',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 80,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  statusColorIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  deviceNameText: {
    color: '#333',
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    flex: 1,
  },
});
