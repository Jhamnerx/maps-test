import React, { useRef, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform, Image } from 'react-native';
import { AnimatedRegion, MarkerAnimated } from 'react-native-maps';
import config from '../../config';
import type { UnifiedDevice } from '../../models/Device';
import { useDeviceStatusComplete } from '../../utils/deviceHelpers';

interface DeviceMarkerProps {
  device: UnifiedDevice;
  isSelected?: boolean;
  showMarkerNames?: boolean;
  onPress: (device: UnifiedDevice) => void;
}

export const DeviceMarker = React.memo(
  ({ device, isSelected = false, showMarkerNames = true, onPress }: DeviceMarkerProps) => {
    const markerRef = useRef<any>(null);
    const prevCoordinateRef = useRef({ latitude: device.lat, longitude: device.lng });
    const getDeviceStatusComplete = useDeviceStatusComplete();

    // Crear AnimatedRegion para las coordenadas del marcador
    const [coordinate] = useState(
      () =>
        new AnimatedRegion({
          latitude: device.lat,
          longitude: device.lng,
          latitudeDelta: 0,
          longitudeDelta: 0,
        })
    );

    // Configuración del ícono
    const shouldRotate = device.icon?.type === 'rotating';
    const rotation = shouldRotate ? device.course : 0;
    const imageUrl = device.icon?.path;
    const fullImageUrl = imageUrl ? `${config.defaultServer}/${imageUrl}` : null;

    // Obtener estado completo del dispositivo
    const deviceStatus = getDeviceStatusComplete(device);

    // Animar marcador cuando cambien las coordenadas
    useEffect(() => {
      const currentCoordinate = { latitude: device.lat, longitude: device.lng };
      const prevCoordinate = prevCoordinateRef.current;

      // Verificar si las coordenadas han cambiado significativamente (> 0.0001 grados ≈ 11 metros)
      const latDiff = Math.abs(currentCoordinate.latitude - prevCoordinate.latitude);
      const lngDiff = Math.abs(currentCoordinate.longitude - prevCoordinate.longitude);
      const hasSignificantChange = latDiff > 0.0001 || lngDiff > 0.0001;

      if (hasSignificantChange) {
        const duration = 1000;

        if (Platform.OS === 'android') {
          if (markerRef.current) {
            markerRef.current.animateMarkerToCoordinate(currentCoordinate, duration);
            // Redraw después de la animación
            setTimeout(() => {
              markerRef.current?.redraw();
            }, duration + 100);
          }
        } else {
          // En iOS usar setValue para establecer nueva posición
          coordinate.setValue({
            ...currentCoordinate,
            latitudeDelta: 0,
            longitudeDelta: 0,
          });
          // Redraw después de setValue
          setTimeout(() => {
            markerRef.current?.redraw();
          }, 100);
        }
      }

      // Actualizar la referencia anterior
      prevCoordinateRef.current = currentCoordinate;
    }, [device.lat, device.lng, device.id, coordinate]);

    // Redraw cuando cambian propiedades visuales
    useEffect(() => {
      // Usar redraw en lugar de tracksViewChanges para mejor rendimiento
      const timer = setTimeout(() => {
        markerRef.current?.redraw();
      }, 50);

      return () => clearTimeout(timer);
    }, [
      device.speed,
      device.online,
      device.icon_color,
      device.name,
      deviceStatus.status_color,
      showMarkerNames,
      isSelected,
      fullImageUrl,
    ]);

    return (
      <MarkerAnimated
        ref={markerRef}
        identifier={device.id.toString()}
        coordinate={coordinate as any}
        rotation={0}
        onPress={() => onPress(device)}
        style={isSelected ? { transform: [{ scale: 1.2 }] } : undefined}
        anchor={{ x: 0.5, y: 0.5 }}
        centerOffset={{ x: 0, y: 0 }}
        tracksViewChanges={false}>
        <View style={styles.container}>
          {/* Label del marcador */}
          {showMarkerNames && (
            <View style={styles.label}>
              <View style={[styles.leftColor, { backgroundColor: deviceStatus.status_color }]} />
              <Text style={styles.labelText}>
                {device.id}.- {device.name} - {device.speed}kph
              </Text>
            </View>
          )}

          {/* Imagen del dispositivo */}
          {fullImageUrl ? (
            <Image
              source={{ uri: fullImageUrl }}
              style={[
                styles.carImage,
                shouldRotate && { transform: [{ rotate: `${rotation}deg` }] },
              ]}
              resizeMode="contain"
            />
          ) : (
            <View
              style={[
                styles.defaultMarker,
                { backgroundColor: deviceStatus.status_color },
                shouldRotate && { transform: [{ rotate: `${rotation}deg` }] },
              ]}>
              <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold' }}>🚗</Text>
            </View>
          )}
        </View>
      </MarkerAnimated>
    );
  },
  (prevProps: DeviceMarkerProps, nextProps: DeviceMarkerProps) => {
    // Con tracksViewChanges=true, permitir re-renders para cambios de contenido dinámico
    // Solo bloquear re-renders cuando NO hay cambios significativos
    return (
      prevProps.device.id === nextProps.device.id &&
      prevProps.device.lat === nextProps.device.lat &&
      prevProps.device.lng === nextProps.device.lng &&
      prevProps.device.speed === nextProps.device.speed && // ← Importante para speed
      prevProps.device.online === nextProps.device.online && // ← Importante para color
      prevProps.device.icon_color === nextProps.device.icon_color && // ← Importante para color
      prevProps.device.course === nextProps.device.course &&
      prevProps.device.icon?.path === nextProps.device.icon?.path &&
      prevProps.device.icon?.type === nextProps.device.icon?.type &&
      prevProps.isSelected === nextProps.isSelected &&
      prevProps.showMarkerNames === nextProps.showMarkerNames // ← Importante para toggle
    );
  }
);

DeviceMarker.displayName = 'DeviceMarker';
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    elevation: 4, // sombra en Android
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 }, // sombra en iOS
    marginBottom: 4, // Espacio entre label e ícono
  },
  leftColor: {
    width: 6,
    borderRadius: 4,
    backgroundColor: 'red',
    marginRight: 6,
  },
  labelText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  carImage: {
    width: 60,
    height: 60,
    marginTop: 0, // Sin margen para centrado perfecto
  },
  defaultMarker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
    marginTop: 0, // Sin margen para centrado perfecto
  },
});
