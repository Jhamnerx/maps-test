import React, { forwardRef, useImperativeHandle, useRef, useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, Alert, Linking } from 'react-native';
import { Ionicons, EvilIcons, SimpleLineIcons } from '@expo/vector-icons';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';

import { Device } from '../../models/Device';
import CustomIcon from '../CustomIcon';
import DeviceCommandModal from '../modal/DeviceCommandModal';
import {
  useDeviceStatusComplete,
  getTimeAgo,
  getCardinalDirection,
} from '../../utils/deviceHelpers';
import addressService from '../../services/addressService';

// SVG imports
import Command from '../../assets/svg/padlock.svg';
import config from '../../config';
import { getSensorImage } from '../../assets/images/sensores';

export interface DeviceTrackingBottomSheetRef {
  close: () => void;
  snapToIndex: (index: number) => void;
}

interface DeviceTrackingBottomSheetProps {
  device: Device;
  onClose?: () => void;
  onPositionChange?: (snapIndex: number, position: number) => void;
  onCommandsPress?: () => void;
  onHistoryPress?: () => void;
  onReportsPress?: () => void;
  onPlaybackPress?: () => void;
  onExitTracking?: () => void;
}

const DeviceTrackingBottomSheet = forwardRef<
  DeviceTrackingBottomSheetRef,
  DeviceTrackingBottomSheetProps
>(
  (
    {
      device,
      onClose,
      onPositionChange,
      onCommandsPress,
      onHistoryPress,
      onReportsPress,
      onPlaybackPress,
      onExitTracking,
    },
    ref
  ) => {
    const bottomSheetRef = useRef<BottomSheet>(null);
    const [address, setAddress] = useState<string>('Cargando ubicación...');
    const [showInfo, setShowInfo] = useState(true);
    const [showSensors, setShowSensors] = useState(true);
    const [showServices, setShowServices] = useState(false);
    const [currentSnapIndex, setCurrentSnapIndex] = useState(0);
    const [isAtBottom, setIsAtBottom] = useState(false);
    const [showCommandModal, setShowCommandModal] = useState(false);

    const snapPoints = ['30%', '35%', '45%', '65%', '75%', '80%', '95%'];

    const handleScroll = (event: any) => {
      const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
      const isCloseToBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - 20;

      if (isAtBottom && isCloseToBottom && currentSnapIndex < snapPoints.length - 1) {
        // Expandir al siguiente snap point
        const nextIndex = currentSnapIndex + 1;
        bottomSheetRef.current?.snapToIndex(nextIndex);
        setIsAtBottom(false);
      }

      setIsAtBottom(isCloseToBottom);
    };

    const handleScrollEndDrag = (event: any) => {
      const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
      const isAtBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - 10;

      if (isAtBottom && currentSnapIndex < snapPoints.length - 1) {
        setTimeout(() => {
          const nextIndex = currentSnapIndex + 1;
          bottomSheetRef.current?.snapToIndex(nextIndex);
        }, 100);
      }
    };

    const getDeviceStatusComplete = useDeviceStatusComplete();
    const deviceStatus = getDeviceStatusComplete(device);
    const statusColor = deviceStatus.status_color;

    useImperativeHandle(ref, () => ({
      close: () => bottomSheetRef.current?.close(),
      snapToIndex: (index: number) => bottomSheetRef.current?.snapToIndex(index),
    }));

    useEffect(() => {
      if (device.lat && device.lng) {
        const timer = setTimeout(async () => {
          try {
            const locationAddress = await addressService.getAddress(device.lat, device.lng);
            console.log('📍 Dirección obtenida:', locationAddress);

            setAddress(locationAddress);
          } catch (error) {
            console.error('Error al obtener la dirección:', error);
            setAddress('No se pudo obtener la dirección');
          }
        }, 100);

        return () => clearTimeout(timer);
      }
    }, [device.lat, device.lng]);

    const imageUrl = device.icon?.path;
    const fullImageUrl = imageUrl ? `${config.defaultServer}/${imageUrl}` : null;

    // Función para obtener texto de estado
    const getStatusText = (device: Device) => {
      return deviceStatus.status_text;
    };

    // Función para abrir mapas
    const openMap = (type: 'google' | 'waze') => {
      const lat = device.lat;
      const lng = device.lng;

      if (!lat || !lng) {
        Alert.alert('Error', 'No se encontraron coordenadas válidas');
        return;
      }

      const url =
        type === 'google'
          ? `https://www.google.com/maps?q=${lat},${lng}`
          : `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`;

      Linking.openURL(url).catch((err) => Alert.alert('Error', 'No se pudo abrir la aplicación'));
    };

    // Función para abrir Street View
    const openStreetView = () => {
      const lat = device.lat;
      const lng = device.lng;

      if (!lat || !lng) {
        Alert.alert('Error', 'No se encontraron coordenadas válidas');
        return;
      }

      // URL de Google Street View con las coordenadas del dispositivo
      const streetViewUrl = `https://www.google.com/maps/@${lat},${lng},3a,75y,0h,90t/data=!3m7!1e1!3m5!1s!2e0!6s!7i16384!8i8192?entry=ttu`;

      Linking.openURL(streetViewUrl).catch((err) =>
        Alert.alert('Error', 'No se pudo abrir Google Street View')
      );
    };

    // Funciones de navegación
    const handleCommandPress = () => {
      setShowCommandModal(true);
    };

    const handleHistoryPress = () => {
      if (onHistoryPress) {
        onHistoryPress();
      } else {
        console.log('Abrir historial para dispositivo:', device.name);
      }
    };

    const handleReportPress = () => {
      if (onReportsPress) {
        onReportsPress();
      } else {
        console.log('Abrir reportes para dispositivo:', device.name);
      }
    };

    // Función para obtener sensores reales del dispositivo
    const getDeviceSensors = () => {
      if (!device.sensors) return [];

      // Si sensors es string, parsearlo
      if (typeof device.sensors === 'string') {
        try {
          const parsedSensors = JSON.parse(device.sensors);
          return Array.isArray(parsedSensors) ? parsedSensors : [];
        } catch (error) {
          console.error('Error parsing sensors:', error);
          return [];
        }
      }

      // Si sensors ya es array, usarlo directamente
      return Array.isArray(device.sensors) ? device.sensors : [];
    };

    // Obtener sensores reales del dispositivo
    const sensors = getDeviceSensors();

    // Obtener servicios reales del dispositivo
    const getDeviceServices = () => {
      if (!device.services) return [];

      // Si services es string, parsearlo
      if (typeof device.services === 'string') {
        try {
          const parsedServices = JSON.parse(device.services);
          return Array.isArray(parsedServices) ? parsedServices : [];
        } catch (error) {
          console.error('Error parsing services:', error);
          return [];
        }
      }

      // Si services ya es array, usarlo directamente
      return Array.isArray(device.services) ? device.services : [];
    };

    // Obtener servicios reales del dispositivo
    const services = getDeviceServices();

    return (
      <>
        <BottomSheet
          ref={bottomSheetRef}
          index={0}
          snapPoints={snapPoints}
          enablePanDownToClose={true}
          enableDynamicSizing={false}
          maxDynamicContentSize={300}
          onClose={() => {
            // Solo salir del tracking cuando se cierre por deslizar hacia abajo
            if (onExitTracking) {
              onExitTracking();
            }
          }}
          onChange={(index) => {
            // Actualizar el índice actual para el control de scroll
            setCurrentSnapIndex(index >= 0 ? index : 0);

            if (onPositionChange) {
              // Calcular posición basada en el índice
              const position = index >= 0 ? index / (snapPoints.length - 1) : 0;
              onPositionChange(index, position);
            }
            // Si el index es -1, significa que se cerró deslizando hacia abajo
            if (index === -1 && onExitTracking) {
              onExitTracking();
            }
          }}
          enableContentPanningGesture={false}
          keyboardBehavior="fillParent"
          keyboardBlurBehavior="restore"
          android_keyboardInputMode="adjustPan"
          backgroundStyle={{
            backgroundColor: 'white',
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.1,
            shadowRadius: 10,
            elevation: 10,
            marginHorizontal: 5,
          }}
          handleIndicatorStyle={{
            backgroundColor: '#DDD',
            width: 40,
            height: 4,
            borderRadius: 2,
          }}>
          {/* Encabezado del dispositivo */}

          <View className="px-6">
            <View className="flex-row items-center justify-between">
              <View className="flex-1 flex-row items-center">
                {fullImageUrl ? (
                  <Image
                    source={{ uri: fullImageUrl }}
                    className="mr-3 h-14 w-14"
                    style={{ resizeMode: 'contain' }}
                  />
                ) : (
                  <View className="mr-3 h-12 w-12 items-center justify-center">
                    <CustomIcon name="device" size={24} color={statusColor} />
                  </View>
                )}
                <View className="flex-1">
                  <Text className="mb-1 text-sm font-semibold text-gray-800" numberOfLines={1}>
                    {device.id}.- {device.name}
                  </Text>
                  <View
                    className="self-start rounded-lg px-7 py-1"
                    style={{ backgroundColor: statusColor }}>
                    <Text className="text-xs font-semibold text-white">
                      {getStatusText(device)}
                    </Text>
                  </View>
                </View>
              </View>
              <View className="ml-3 items-center">
                <View
                  className="h-12 w-12 items-center justify-center rounded-full border border-gray-300 bg-white shadow-lg"
                  style={{ elevation: 4 }}>
                  <TouchableOpacity
                    onPress={handleCommandPress}
                    className="h-10 w-10 items-center justify-center rounded-full shadow-md"
                    style={{ backgroundColor: statusColor, elevation: 3 }}>
                    <Command width={14} height={16} fill="white" />
                  </TouchableOpacity>
                </View>
                <Text className="mt-1 text-xs text-black">Comandos</Text>
              </View>
            </View>
            {/* Línea separadora que respeta los márgenes */}
            <View className="mt-1 h-px bg-gray-200" />
          </View>

          <BottomSheetScrollView
            className="flex-1 px-5"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 30 }}
            onScroll={handleScroll}
            onScrollEndDrag={handleScrollEndDrag}
            scrollEventThrottle={16}>
            {/* Información del dispositivo */}
            <View className="mb-6 pl-8">
              <View className="flex-row items-center justify-between py-4">
                <Text className="text-xl font-bold text-gray-800">Información</Text>
                <TouchableOpacity
                  onPress={() => setShowInfo(!showInfo)}
                  className="ml-4 h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white shadow-lg"
                  style={{ elevation: 4 }}>
                  <Ionicons
                    name={showInfo ? 'chevron-up' : 'chevron-down'}
                    size={24}
                    color={statusColor}
                  />
                </TouchableOpacity>
              </View>

              {showInfo && (
                <>
                  <View className="pt-2">
                    <View className="gap-2">
                      <View className="min-h-11 flex-row items-center py-1">
                        <View className="mr-2 min-w-5 flex-row items-center">
                          <EvilIcons name="location" size={16} color={statusColor} />
                        </View>
                        <Text className="flex-1 text-sm text-gray-800">
                          {address || 'Cargando...'}
                        </Text>
                      </View>
                      <View className="min-h-11 flex-row items-center py-1">
                        <View className="mr-2 min-w-5 flex-row items-center">
                          <EvilIcons name="clock" size={16} color={statusColor} />
                        </View>
                        <Text className="flex-1 text-sm text-gray-800">
                          Últ. Conexión: {device.time}
                        </Text>
                      </View>
                      <View className="min-h-11 flex-row items-center py-1">
                        <View className="mr-2 min-w-5 flex-row items-center">
                          <Ionicons name="footsteps-outline" size={16} color={statusColor} />
                        </View>
                        <Text className="flex-1 text-sm text-gray-800">
                          Online: {getTimeAgo(device.time)}
                        </Text>
                      </View>
                      <View className="min-h-11 flex-row items-center py-1">
                        <View className="mr-2 min-w-5 flex-row items-center">
                          <EvilIcons name="clock" size={16} color={statusColor} />
                        </View>
                        <Text className="flex-1 text-sm text-gray-800">
                          Duración de estacionado: {device.stop_duration}
                        </Text>
                      </View>
                      <View className="min-h-11 flex-row items-center py-1">
                        <View className="mr-2 min-w-5 flex-row items-center">
                          <SimpleLineIcons name="compass" size={16} color={statusColor} />
                        </View>
                        <Text className="flex-1 text-sm text-gray-800">
                          Se dirige al: {getCardinalDirection(device.course || 0)}
                        </Text>
                      </View>
                      <View className="min-h-11 flex-row items-center py-1">
                        <View className="mr-2 min-w-5 flex-row items-center">
                          <MaterialDesignIcons name="rotate-360" size={16} color={statusColor} />
                        </View>
                        <Text className="flex-1 text-sm text-gray-800">
                          Ángulo: {device.course}°
                        </Text>
                      </View>
                      <View className="min-h-11 flex-row items-center py-2">
                        <View className="mr-2 min-w-5 flex-row items-center">
                          <Ionicons name="stats-chart" size={16} color={statusColor} />
                        </View>
                        <Text className="flex-1 text-sm text-gray-800">
                          Altitud: {device.altitude || 0} {device.unit_of_altitude}
                        </Text>
                      </View>
                      <View className="min-h-11 flex-row items-center py-2">
                        <View className="mr-2 min-w-5 flex-row items-center">
                          <Ionicons name="folder-outline" size={16} color={statusColor} />
                        </View>
                        <Text className="flex-1 text-sm text-gray-800">
                          Grupo: {(device as any).group_title || 'Sin grupo'}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Enlaces de navegación */}
                  <View className="mt-5 gap-3">
                    <TouchableOpacity
                      className="flex-row items-center py-3"
                      onPress={() => openMap('google')}>
                      <MaterialDesignIcons name="google-maps" size={20} color={statusColor} />
                      <Text className="ml-3 text-sm font-medium" style={{ color: statusColor }}>
                        Abrir en Google Maps
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      className="flex-row items-center py-3"
                      onPress={openStreetView}>
                      <MaterialDesignIcons name="google-maps" size={20} color={statusColor} />
                      <Text className="ml-3 text-sm font-medium" style={{ color: statusColor }}>
                        Abrir vista de Calle
                      </Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </View>

            {/* Botones de acción */}
            <View
              className="mx-2 mb-6 mt-4 flex-row rounded-xl py-4"
              style={{ backgroundColor: statusColor }}>
              <TouchableOpacity className="flex-1 items-center py-3" onPress={handleCommandPress}>
                <Ionicons name="terminal-outline" size={24} color="white" />
                <Text className="mt-2 text-center text-xs font-semibold text-white">Comandos</Text>
              </TouchableOpacity>

              <TouchableOpacity className="flex-1 items-center py-3" onPress={handleHistoryPress}>
                <Ionicons name="time-outline" size={24} color="white" />
                <Text className="mt-2 text-center text-xs font-semibold text-white">Historial</Text>
              </TouchableOpacity>

              <TouchableOpacity className="flex-1 items-center py-3" onPress={handleReportPress}>
                <Ionicons name="bar-chart" size={24} color="white" />
                <Text className="mt-2 text-center text-xs font-semibold text-white">Reportes</Text>
              </TouchableOpacity>
            </View>

            {/* Sensores */}
            {sensors && sensors.length > 0 && (
              <View className="mb-6">
                <View className="flex-row items-center justify-between py-4">
                  <Text className="text-xl font-bold text-gray-800">
                    Sensores ({sensors.length})
                  </Text>
                  <TouchableOpacity
                    onPress={() => setShowSensors(!showSensors)}
                    className="ml-4 h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white shadow-lg"
                    style={{ elevation: 4 }}>
                    <Ionicons
                      name={showSensors ? 'chevron-up' : 'chevron-down'}
                      size={24}
                      color={statusColor}
                    />
                  </TouchableOpacity>
                </View>

                {showSensors && (
                  <View
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-lg"
                    style={{ elevation: 3 }}>
                    {sensors.map((sensor, index) => (
                      <View
                        key={index}
                        className={`flex-row items-center py-3 ${index < sensors.length - 1 ? 'border-b border-gray-100' : ''}`}>
                        <View className="mr-4 h-8 w-8 items-center justify-center">
                          <Image
                            source={getSensorImage(sensor.type, sensor.val, sensor.tag_name)}
                            className="h-6 w-6"
                            style={{ resizeMode: 'contain' }}
                          />
                        </View>
                        <View className="flex-1">
                          <Text className="text-sm font-semibold text-slate-700" numberOfLines={1}>
                            {sensor.name || sensor.type}
                          </Text>
                        </View>
                        <View className="ml-4 mr-4">
                          <Text className="text-sm font-bold text-blue-600" numberOfLines={1}>
                            {sensor.value}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            )}

            {/* Servicios */}
            {services && services.length > 0 && (
              <View className="mb-6">
                <View className="flex-row items-center justify-between py-4">
                  <Text className="text-xl font-bold text-gray-800">
                    Servicios ({services.length})
                  </Text>
                  <TouchableOpacity
                    onPress={() => setShowServices(!showServices)}
                    className="ml-4 h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white shadow-lg"
                    style={{ elevation: 4 }}>
                    <Ionicons
                      name={showServices ? 'chevron-up' : 'chevron-down'}
                      size={24}
                      color={statusColor}
                    />
                  </TouchableOpacity>
                </View>

                {showServices && (
                  <View
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-lg"
                    style={{ elevation: 3 }}>
                    {services.map((service, index) => (
                      <View
                        key={service.id || index}
                        className={`flex-row items-center py-3 ${index < services.length - 1 ? 'border-b border-gray-100' : ''}`}>
                        <View className="flex-1">
                          <Text className="text-sm font-semibold text-slate-700" numberOfLines={1}>
                            {service.name}
                          </Text>
                        </View>
                        <View className="ml-4 mr-4">
                          <Text
                            className={`text-sm font-bold ${service.expiring ? 'text-red-600' : 'text-blue-600'}`}
                            numberOfLines={1}>
                            {service.value}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            )}
          </BottomSheetScrollView>
        </BottomSheet>

        {/* Modal de comandos */}
        <DeviceCommandModal
          visible={showCommandModal}
          deviceId={device.id}
          deviceName={device.name}
          onClose={() => setShowCommandModal(false)}
          onCommandSent={(success, message) => {
            // Ya no necesitamos mostrar alertas aquí porque el modal maneja los toasts
            // El modal ahora muestra su propia confirmación con botón para ver comandos
          }}
        />
      </>
    );
  }
);

DeviceTrackingBottomSheet.displayName = 'DeviceTrackingBottomSheet';

export default DeviceTrackingBottomSheet;
