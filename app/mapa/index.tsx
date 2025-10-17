import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Alert, View, Dimensions, TouchableOpacity, Text } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import MapTypeSelector from '../../components/modal/MapTypeSelector';
import MapSidebar from '../../components/modal/MapSidebar';
import MapTopLeftControls from '../../components/mapa/MapTopLeftControls';
import MapTopCenterStatus from '../../components/mapa/MapTopCenterStatus';
import MapTopRightControls from '../../components/mapa/MapTopRightControls';
import { DeviceMarker } from '../../components/mapa/DeviceMarker';
import { DeviceTrails } from '../../components/mapa/DeviceTrails';
import GeofenceMarkers from '../../components/mapa/GeofenceMarkers';
import DeviceTrackingBottomSheet from '../../components/tracking/DeviceTrackingBottomSheet';
import DeviceTrackingWidgets from '../../components/tracking/DeviceTrackingWidgets';
import { useDevicesWithPolling } from '../../contexts/DevicesContext';
import { usePolling } from '../../hooks/usePolling';
import { useTracking } from '../../contexts/TrackingContext';
import { useGeofences } from '../../hooks/useGeofences';
import type { UnifiedDevice } from '../../models/Device';

const HASH_KEY = 'user_api_hash';

export default function MapaScreen() {
  const [mapType, setMapType] = useState<'standard' | 'satellite' | 'hybrid'>('standard');
  const [showMapTypeSelector, setShowMapTypeSelector] = useState(false);
  const [showTraffic, setShowTraffic] = useState(false);
  const [showClusters, setShowClusters] = useState(true);
  const [showGeofences, setShowGeofences] = useState(true);
  const [showMarkerNames, setShowMarkerNames] = useState(true);
  const [showTrails, setShowTrails] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<UnifiedDevice | null>(null);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [mapZoom, setMapZoom] = useState(10);
  const { isTrackingMode, setIsTrackingMode } = useTracking();
  const [trackedDevice, setTrackedDevice] = useState<UnifiedDevice | null>(null);
  const [bottomSheetPosition, setBottomSheetPosition] = useState(0);
  const mapRef = useRef<MapView>(null);
  const router = useRouter();

  // Función para cerrar sesión
  const handleLogout = useCallback(async () => {
    Alert.alert('Cerrar Sesión', '¿Estás seguro de que quieres cerrar sesión?', [
      {
        text: 'Cancelar',
        style: 'cancel',
      },
      {
        text: 'Cerrar Sesión',
        style: 'destructive',
        onPress: async () => {
          try {
            // Limpiar el hash de la API
            await AsyncStorage.removeItem(HASH_KEY);
            // Redirigir al login
            router.replace('/auth/login');
          } catch (error) {
            console.error('Error al cerrar sesión:', error);
            Alert.alert('Error', 'No se pudo cerrar la sesión');
          }
        },
      },
    ]);
  }, [router]);

  // Usar el DevicesContext global con polling habilitado para la pantalla de mapa
  const { state, devices, deviceGroups, metrics, forceUpdate, mergeDevicesDirectly } =
    useDevicesWithPolling(
      'mapa',
      true // Habilitar polling para esta pantalla
    );

  // Hook para geocercas
  const { geofences, toggleGeofenceActive } = useGeofences();

  // Configuración de polling optimizada
  const pollingConfig = useRef({
    checkFrequency: 10, // 30 segundos entre checks
    offlineTimeout: 120, // 2 minutos para considerar offline
    maxRetries: 3,
    retryDelay: 5000, // 5 segundos entre reintentos
  });

  const handleDeviceUpdate = useCallback(
    (updatedDevices: UnifiedDevice[]) => {
      // OPTIMIZACIÓN: Usar merge directo en lugar de HTTP request
      if (updatedDevices.length > 0) {
        try {
          mergeDevicesDirectly(updatedDevices);
        } catch (_error) {
          console.log('❌ Error al fusionar dispositivos directamente:', _error);

          forceUpdate(); // Fallback en caso de error
        }
      }
    },
    [mergeDevicesDirectly, forceUpdate]
  );

  const handlePollingError = useCallback((_error: Error) => {
    // Error handling without logging
  }, []);

  // Nuevo sistema de polling GPSWox optimizado
  const pollingSystem = usePolling({
    autoStart: false, // No auto-start, se iniciará después de la carga inicial
    pollingConfig: pollingConfig.current,
    onDeviceUpdate: handleDeviceUpdate,
    onError: handlePollingError,
    enableLogs: false,
  });

  const handleMyLocation = async () => {
    if (isGettingLocation) return;

    setIsGettingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permisos de ubicación',
          'Se necesitan permisos de ubicación para mostrar tu posición en el mapa.',
          [{ text: 'OK' }]
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude } = location.coords;

      if (mapRef.current) {
        mapRef.current.animateToRegion(
          {
            latitude,
            longitude,
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
          },
          1000
        );
      }
    } catch (_error) {
      console.log('❌ Error al obtener ubicación:', _error);
      Alert.alert(
        'Error de ubicación',
        'No se pudo obtener tu ubicación. Por favor, verifica que el GPS esté habilitado.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsGettingLocation(false);
    }
  };

  const handleRefresh = useCallback(async () => {
    if (state.isLoading) return;

    try {
      // Si es la primera carga O hay pocos dispositivos, usar carga completa
      if (!state.isInitialized || devices.length === 0) {
        await forceUpdate(); // get_devices (datos completos)
      } else {
        // Si ya hay datos, solo actualizar con polling
        await pollingSystem.forceUpdate(); // get_devices_latest (solo cambios)
      }
    } catch (_error) {
      // En caso de error con latest, fallback a carga completa
      console.log('❌ Error al obtener dispositivos (latest):', _error);
      await forceUpdate();
    }
  }, [state.isLoading, state.isInitialized, devices.length, forceUpdate, pollingSystem]);

  /**
   * Procesa el tail para convertirlo en coordenadas usando los datos parseados
   */
  // NOTA: Función comentada por no estar en uso actualmente
  // const processDeviceTail = useCallback((device: UnifiedDevice) => {
  //   // Si hay datos parseados, usarlos directamente
  //   if (device.parsedTail && Array.isArray(device.parsedTail)) {
  //     return device.parsedTail.map((point: any) => ({
  //       latitude: parseFloat(point.lat),
  //       longitude: parseFloat(point.lng),
  //     }));
  //   }
  //   return [];
  // }, []);

  // Función para centrar el mapa en todos los dispositivos
  const centerMapToDevices = useCallback(() => {
    if (devices.length === 0 || !mapRef.current) return;

    const visibleDevices = devices.filter((device) => {
      // Filtrar dispositivos con coordenadas válidas
      return (
        device.lat &&
        device.lng &&
        !isNaN(device.lat) &&
        !isNaN(device.lng) &&
        device.lat !== 0 &&
        device.lng !== 0
      );
    });

    if (visibleDevices.length === 0) return;

    const coordinates = visibleDevices.map((device) => ({
      latitude: device.lat,
      longitude: device.lng,
    }));

    const minLat = Math.min(...coordinates.map((coord) => coord.latitude));
    const maxLat = Math.max(...coordinates.map((coord) => coord.latitude));
    const minLng = Math.min(...coordinates.map((coord) => coord.longitude));
    const maxLng = Math.max(...coordinates.map((coord) => coord.longitude));

    const latitudeDelta = (maxLat - minLat) * 1.2 || 0.01;
    const longitudeDelta = (maxLng - minLng) * 1.2 || 0.01;

    mapRef.current.animateToRegion(
      {
        latitude: (minLat + maxLat) / 2,
        longitude: (minLng + maxLng) / 2,
        latitudeDelta,
        longitudeDelta,
      },
      1500
    );
  }, [devices]);

  const handleShare = useCallback(() => {
    // Función de compartir deshabilitada - pantalla eliminada
    console.log('Función de compartir no disponible');
  }, []);

  // Función para activar modo tracking
  const handleDevicePress = useCallback(
    (device: UnifiedDevice) => {
      setTrackedDevice(device);
      setIsTrackingMode(true);
      setSelectedDevice(device);

      // Centrar el mapa en el dispositivo seleccionado
      if (mapRef.current) {
        mapRef.current.animateToRegion(
          {
            latitude: device.lat,
            longitude: device.lng,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          },
          1000
        );
      }
    },
    [setIsTrackingMode]
  );

  // Función para salir del modo tracking
  const handleExitTracking = useCallback(() => {
    setIsTrackingMode(false);
    setTrackedDevice(null);
    setSelectedDevice(null);

    // Volver a mostrar todos los dispositivos
    centerMapToDevices();
  }, [centerMapToDevices, setIsTrackingMode]);

  // Manejar cambios de posición del BottomSheet
  const handleBottomSheetPositionChange = useCallback((snapIndex: number, position: number) => {
    // Obtener dimensiones de la pantalla para calcular la posición real
    const screenHeight = Dimensions.get('window').height;

    // Snap points del BottomSheet: ['30%', '35%', '45%', '65%', '75%', '80%', '95%']
    const snapPoints = [0.3, 0.35, 0.45, 0.65, 0.75, 0.8, 0.95];

    // Si el snapIndex es válido, usar el porcentaje correspondiente
    let actualPosition = 0;
    if (snapIndex >= 0 && snapIndex < snapPoints.length) {
      actualPosition = snapPoints[snapIndex] * screenHeight;
    }

    // Limitar el movimiento de los widgets hasta el 75% (índice 4)
    const maxMovement = 0.75 * screenHeight; // 75%
    const limitedPosition = Math.min(actualPosition, maxMovement);

    setBottomSheetPosition(limitedPosition);
  }, []);

  // Efecto para centrar automáticamente en la primera carga
  useEffect(() => {
    if (isFirstLoad && devices.length > 0) {
      // Pequeño delay para asegurar que el mapa esté listo
      setTimeout(() => {
        centerMapToDevices();
        setIsFirstLoad(false);
      }, 1000); // Aumentar delay para asegurar que el mapa esté completamente cargado
    }
  }, [devices, isFirstLoad, centerMapToDevices, setIsFirstLoad]);

  // Efecto para iniciar polling después de la carga inicial de dispositivos
  useEffect(() => {
    if (state.isInitialized && devices.length > 0 && !pollingSystem.isActive) {
      // Iniciar polling con un pequeño delay para asegurar estabilidad
      setTimeout(() => {
        pollingSystem.start();
      }, 1000);
    }
  }, [state.isInitialized, devices.length, pollingSystem]);

  // Efecto para seguimiento automático en modo tracking
  useEffect(() => {
    if (isTrackingMode && trackedDevice && mapRef.current) {
      const followDevice = () => {
        mapRef.current?.animateToRegion(
          {
            latitude: trackedDevice.lat,
            longitude: trackedDevice.lng,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          },
          1000
        );
      };

      // Seguir inmediatamente
      followDevice();

      // Seguir cada 3 segundos si el dispositivo se está moviendo
      const followInterval = setInterval(() => {
        if (trackedDevice.speed > 0) {
          followDevice();
        }
      }, 3000);

      return () => clearInterval(followInterval);
    }
  }, [isTrackingMode, trackedDevice]);

  // Obtener métricas reales de dispositivos
  const deviceMetrics = metrics;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Mapa en pantalla completa */}
      <MapView
        key={`map-${devices.length}-${state.isInitialized}`}
        ref={mapRef}
        style={{ flex: 1 }}
        provider={PROVIDER_GOOGLE}
        mapType={mapType}
        showsTraffic={showTraffic}
        showsUserLocation={true}
        showsMyLocationButton={false}
        showsCompass={false}
        showsScale={false}
        showsBuildings={true}
        showsIndoors={true}
        toolbarEnabled={false}
        rotateEnabled={!isTrackingMode} // Deshabilitar rotación en modo tracking
        scrollEnabled={!isTrackingMode} // Deshabilitar scroll en modo tracking
        zoomEnabled={true}
        pitchEnabled={!isTrackingMode} // Deshabilitar pitch en modo tracking
        initialRegion={{
          latitude: -9.678078,
          longitude: -76.005566,
          latitudeDelta: 6,
          longitudeDelta: 6,
        }}
        onRegionChangeComplete={(region) => {
          const zoom = Math.log2(360 / region.latitudeDelta);
          setMapZoom(zoom);
        }}>
        {/* Marcadores de dispositivos optimizados */}
        {isTrackingMode && trackedDevice ? (
          // En modo tracking, solo mostrar el dispositivo seguido
          <DeviceMarker
            key={`tracked-marker-${trackedDevice.id}-${showMarkerNames}`}
            device={trackedDevice}
            isSelected={true}
            showMarkerNames={showMarkerNames}
            onPress={() => {}} // No action needed in tracking mode
          />
        ) : (
          // En modo normal, mostrar todos los dispositivos
          devices
            .filter((device) => {
              // Filtrar dispositivos con coordenadas válidas
              return (
                device.lat &&
                device.lng &&
                !isNaN(device.lat) &&
                !isNaN(device.lng) &&
                device.lat !== 0 &&
                device.lng !== 0
              );
            })
            .map((device) => (
              <DeviceMarker
                key={`marker-${device.id}-${showMarkerNames}`}
                device={device}
                isSelected={selectedDevice?.id === device.id}
                showMarkerNames={showMarkerNames}
                onPress={handleDevicePress}
              />
            ))
        )}

        {/* MARCADOR DE PRUEBA - COMENTADO */}
        {/* <Marker
          coordinate={{ latitude: -12.0464, longitude: -77.0428 }}
          anchor={{ x: 0.5, y: 1 }} // Alinea el conjunto al punto del mapa
        >
          <View style={styles.container}>
            <View style={styles.label}>
              <View style={styles.leftColor} />
              <Text style={styles.labelText}>45.- YarisRojo_BSK-019 - 0kph</Text>
            </View>
            <Image
              source={{
                uri: 'https://plataforma.talentustechnology.com/images/device_icons/68b739ee211cf9.38341756.png',
              }}
              style={styles.carImage}
              resizeMode="contain"
            />
          </View>
        </Marker> */}

        {/* Rastros/colas de dispositivos */}
        <DeviceTrails
          devices={isTrackingMode && trackedDevice ? [trackedDevice] : devices}
          showTrails={showTrails}
          mapZoom={mapZoom}
        />

        {/* Geocercas */}
        <GeofenceMarkers geofences={geofences} showGeofences={showGeofences} />
      </MapView>

      {/* Controles superiores izquierda */}
      <MapTopLeftControls onSidebarPress={() => setShowSidebar(true)} onSharePress={handleShare} />

      {/* Estado central superior */}
      <MapTopCenterStatus metrics={deviceMetrics} />

      {/* Controles superiores derecha */}
      <MapTopRightControls
        showTraffic={showTraffic}
        showClusters={showClusters}
        showGeofences={showGeofences}
        showMarkerNames={showMarkerNames}
        showTrails={showTrails}
        isGettingLocation={isGettingLocation}
        isLoading={state.isLoading}
        onMapTypePress={() => setShowMapTypeSelector(!showMapTypeSelector)}
        onMyLocationPress={handleMyLocation}
        onRefreshPress={handleRefresh}
        onTrafficToggle={() => setShowTraffic(!showTraffic)}
        onClustersToggle={() => setShowClusters(!showClusters)}
        onGeofencesToggle={() => setShowGeofences(!showGeofences)}
        onMarkerNamesToggle={() => setShowMarkerNames(!showMarkerNames)}
        onTrailsToggle={() => setShowTrails(!showTrails)}
        onCenterCameraPress={centerMapToDevices}
      />

      {/* Selector de tipo de mapa */}
      <MapTypeSelector
        visible={showMapTypeSelector}
        currentMapType={mapType}
        onSelect={setMapType}
        onClose={() => setShowMapTypeSelector(false)}
      />

      {/* Sidebar de dispositivos */}
      <MapSidebar
        visible={showSidebar}
        devices={devices}
        deviceGroups={deviceGroups}
        geofences={geofences}
        metrics={deviceMetrics}
        onClose={() => setShowSidebar(false)}
        onDeviceSelect={(device) => {
          setSelectedDevice(device);
          if (mapRef.current) {
            mapRef.current.animateToRegion(
              {
                latitude: device.lat,
                longitude: device.lng,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              },
              1000
            );
          }
        }}
        onGeofenceSelect={(geofence) => {
          console.log('📍 [MapaScreen] Geocerca seleccionada:', geofence);

          if (mapRef.current) {
            let targetLatitude: number;
            let targetLongitude: number;
            let latitudeDelta = 0.01;
            let longitudeDelta = 0.01;

            if (geofence.type === 'circle') {
              // Para círculos, usar parsedCenter primero, luego center como fallback
              if (geofence.parsedCenter) {
                targetLatitude = geofence.parsedCenter.latitude;
                targetLongitude = geofence.parsedCenter.longitude;
              } else if (geofence.center) {
                targetLatitude = geofence.center.lat;
                targetLongitude = geofence.center.lng;
              } else {
                console.warn('⚠️ [MapaScreen] Círculo sin coordenadas de centro:', geofence);
                return;
              }

              // Ajustar zoom según el radio del círculo
              if (geofence.radius) {
                // Convertir radio de metros a grados aproximadamente
                const radiusInDegrees = geofence.radius / 111320; // 1 grado ≈ 111.32 km
                latitudeDelta = Math.max(radiusInDegrees * 4, 0.005); // Mínimo zoom
                longitudeDelta = Math.max(radiusInDegrees * 4, 0.005);
              }

              console.log('🎯 [MapaScreen] Moviendo a centro del círculo:', {
                lat: targetLatitude,
                lng: targetLongitude,
                radius: geofence.radius,
                zoom: { latitudeDelta, longitudeDelta },
              });
            } else if (
              geofence.type === 'polygon' &&
              geofence.parsedCoordinates &&
              geofence.parsedCoordinates.length > 0
            ) {
              // Para polígonos, usar la primera coordenada
              targetLatitude = geofence.parsedCoordinates[0].latitude;
              targetLongitude = geofence.parsedCoordinates[0].longitude;

              // Calcular bounds del polígono para ajustar zoom
              if (geofence.parsedCoordinates.length > 1) {
                const lats = geofence.parsedCoordinates.map((c) => c.latitude);
                const lngs = geofence.parsedCoordinates.map((c) => c.longitude);
                const minLat = Math.min(...lats);
                const maxLat = Math.max(...lats);
                const minLng = Math.min(...lngs);
                const maxLng = Math.max(...lngs);

                latitudeDelta = Math.max((maxLat - minLat) * 1.5, 0.005);
                longitudeDelta = Math.max((maxLng - minLng) * 1.5, 0.005);

                // Centrar en el centro del polígono
                targetLatitude = (minLat + maxLat) / 2;
                targetLongitude = (minLng + maxLng) / 2;
              }

              console.log('🎯 [MapaScreen] Moviendo a polígono:', {
                lat: targetLatitude,
                lng: targetLongitude,
                coordCount: geofence.parsedCoordinates.length,
                zoom: { latitudeDelta, longitudeDelta },
              });
            } else {
              console.warn(
                '⚠️ [MapaScreen] No se pudo determinar coordenadas para la geocerca:',
                geofence
              );
              return;
            }

            mapRef.current.animateToRegion(
              {
                latitude: targetLatitude,
                longitude: targetLongitude,
                latitudeDelta,
                longitudeDelta,
              },
              1000
            );
          }
        }}
        onToggleGeofenceActive={toggleGeofenceActive}
      />

      {/* Elementos de tracking - Solo visibles en modo tracking */}
      {isTrackingMode && trackedDevice && (
        <View className="absolute inset-0 z-30">
          {/* Widgets de tracking - Esquina inferior izquierda */}
          <DeviceTrackingWidgets
            device={trackedDevice}
            bottomSheetPosition={bottomSheetPosition}
            onEventPress={() => {
              Alert.alert('Evento', 'Función de eventos en desarrollo');
            }}
          />

          {/* Panel deslizante con información del dispositivo */}
          <DeviceTrackingBottomSheet
            device={trackedDevice}
            onPositionChange={handleBottomSheetPositionChange}
            onCommandsPress={() => {
              Alert.alert('Comandos', 'Función de comandos en desarrollo');
            }}
            onHistoryPress={() => {
              Alert.alert('Historial', 'Función de historial en desarrollo');
            }}
            onReportsPress={() => {
              Alert.alert('Reportes', 'Función de reportes en desarrollo');
            }}
            onPlaybackPress={() => {
              Alert.alert('Reproducción', 'Función de reproducción en desarrollo');
            }}
            onExitTracking={handleExitTracking}
          />
        </View>
      )}

      {/* Botón de cerrar sesión - Solo visible cuando NO está en modo tracking */}
      {!isTrackingMode && (
        <View className="absolute bottom-6 left-6 z-20">
          <TouchableOpacity
            onPress={handleLogout}
            className="flex-row items-center rounded-lg bg-red-500 px-4 py-3 shadow-lg"
            activeOpacity={0.8}>
            <Text className="text-sm font-semibold text-white">Cerrar Sesión</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Debug Overlay - Solo en desarrollo */}
    </GestureHandlerRootView>
  );
}
