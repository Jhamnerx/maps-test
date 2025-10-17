import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
  Image,
  Switch,
  TextInput,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { DeviceMetrics } from '../../services/deviceService';
import { UnifiedDevice, DeviceGroup } from '../../models/Device';
import { Geofence } from '../../models/Geofence';
import { getDeviceStatusComplete, getCardinalDirection } from '../../utils/deviceHelpers';
import { useTranslation } from 'react-i18next';
import config from '../../config';
import GeofenceCard from '../geofences/GeofenceCard';

const { width: screenWidth } = Dimensions.get('window');
const SIDEBAR_WIDTH = screenWidth * 0.85; // 85% del ancho de pantalla

interface MapSidebarProps {
  visible: boolean;
  onClose: () => void;
  devices: UnifiedDevice[];
  deviceGroups?: DeviceGroup[];
  geofences?: Geofence[];
  metrics: DeviceMetrics;
  onDeviceSelect?: (device: UnifiedDevice) => void;
  onDeviceToggle?: (deviceId: number, enabled: boolean) => void;
  onGeofenceSelect?: (geofence: Geofence) => void;
  onToggleGeofenceActive?: (geofenceId: number, active: boolean) => Promise<boolean>;
}

export default function MapSidebar({
  visible,
  onClose,
  devices,
  deviceGroups = [],
  geofences = [],
  metrics,
  onDeviceSelect,
  onDeviceToggle,
  onGeofenceSelect,
  onToggleGeofenceActive,
}: MapSidebarProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'devices' | 'geofences'>('devices');
  const [searchQuery, setSearchQuery] = useState('');
  const slideAnim = React.useRef(new Animated.Value(-SIDEBAR_WIDTH)).current;

  // Usar grupos reales o agrupar por estados si no hay grupos + filtrado por búsqueda
  const finalGroupedDevices = useMemo(() => {
    // Agrupar dispositivos por group_id (más eficiente que por title)
    const groups: { [groupId: number]: UnifiedDevice[] } = {};

    devices.forEach((device) => {
      // El group_id ya viene correctamente asignado desde DeviceService
      const groupId = device.group_id ?? 0;

      if (!groups[groupId]) {
        groups[groupId] = [];
      }
      groups[groupId].push(device);
    });

    // Obtener IDs de grupos y ordenar: group_id 0 primero, luego el resto
    const sortedGroupIds = Object.keys(groups)
      .map((id) => parseInt(id))
      .sort((a, b) => {
        if (a === 0) return -1; // group_id 0 siempre primero
        if (b === 0) return 1;
        return a - b; // Resto en orden numérico
      });

    // Convertir a formato DeviceGroup
    const groupsToProcess = sortedGroupIds.map((groupId, index) => {
      const devicesInGroup = groups[groupId];
      const groupTitle = devicesInGroup[0]?.group_title || t('common.noGroup', 'Sin Grupo');

      return {
        id: index + 1,
        title: groupTitle,
        items: devicesInGroup, // Los devices ya vienen ordenados alfabéticamente del servidor
      };
    });

    // Aplicar filtro de búsqueda si existe
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();

      return groupsToProcess
        .map((group) => ({
          ...group,
          items: (group.items || []).filter((device) => {
            const matchesName = device.name?.toLowerCase().includes(query);
            const matchesPlate = device.plate_number?.toLowerCase().includes(query);
            return matchesName || matchesPlate;
          }),
        }))
        .filter((group) => group.items && group.items.length > 0);
    }

    return groupsToProcess;
  }, [devices, searchQuery, t]); // Agregamos t para las traducciones

  React.useEffect(() => {
    if (visible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -SIDEBAR_WIDTH,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideAnim]);

  if (!visible) return null;

  const handleDevicePress = (device: UnifiedDevice) => {
    onDeviceSelect?.(device);
    onClose(); // Cerrar sidebar al seleccionar dispositivo
  };

  const handleGeofencePress = (geofence: Geofence) => {
    console.log('🎯 [MapSidebar] Geocerca presionada:', {
      id: geofence.id,
      name: geofence.name,
      type: geofence.type,
      hasCenter: !!geofence.center,
      hasParsedCenter: !!geofence.parsedCenter,
      hasCoordinates: !!geofence.parsedCoordinates?.length,
    });

    onGeofenceSelect?.(geofence);
    onClose();
    // NO cerrar el sidebar para permitir seguir interactuando
  };

  return (
    <>
      {/* Overlay - Solo visible cuando el sidebar está activo */}
      {visible && (
        <TouchableOpacity
          className="absolute inset-0 z-40 bg-black/50"
          onPress={onClose}
          activeOpacity={4}
        />
      )}
      {/* Sidebar */}
      <Animated.View
        className="absolute left-0 top-0 z-50 h-full bg-white shadow-2xl"
        style={{
          width: SIDEBAR_WIDTH,
          transform: [{ translateX: slideAnim }],
        }}>
        <SafeAreaView className="flex-1" edges={['top']}>
          {/* Header con título */}
          <View className="border-b border-gray-200 bg-[#060b34] px-4 py-4">
            <View className="flex-row items-center justify-center">
              <Text className="text-center text-lg font-bold text-white">
                Grupos y Dispositivos ({devices.length})
              </Text>
            </View>
          </View>

          {/* Tabs */}
          <View className="flex-row border-b border-gray-200 bg-white">
            <TouchableOpacity
              className={`flex-1 py-3 ${
                activeTab === 'devices' ? 'border-b-2 border-[#060b34]' : ''
              }`}
              onPress={() => setActiveTab('devices')}>
              <Text
                className={`text-center font-semibold ${
                  activeTab === 'devices' ? 'text-[#060b34]' : 'text-gray-500'
                }`}>
                Dispositivos
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className={`flex-1 py-3 ${
                activeTab === 'geofences' ? 'border-b-2 border-[#060b34]' : ''
              }`}
              onPress={() => setActiveTab('geofences')}>
              <Text
                className={`text-center font-semibold ${
                  activeTab === 'geofences' ? 'text-[#060b34]' : 'text-gray-500'
                }`}>
                Geocercas
              </Text>
            </TouchableOpacity>
          </View>

          {/* Barra de búsqueda - Solo visible en tab dispositivos */}
          {activeTab === 'devices' && (
            <View className="bg-white px-4 py-3 shadow-sm">
              <View className="flex-row items-center">
                <View className="flex-1 flex-row items-center rounded-lg bg-slate-100 px-3 py-2">
                  <Ionicons name="search" size={20} color="#64748b" />
                  <TextInput
                    className="ml-2 flex-1 text-slate-800"
                    placeholder="Buscar por nombre o placa..."
                    placeholderTextColor="#94a3b8"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  {searchQuery ? (
                    <TouchableOpacity onPress={() => setSearchQuery('')}>
                      <Ionicons name="close-circle" size={20} color="#94a3b8" />
                    </TouchableOpacity>
                  ) : null}
                </View>
              </View>
            </View>
          )}

          {/* Contenido de las tabs */}
          <View className="flex-1">
            {activeTab === 'devices' && (
              <DevicesTabContent
                deviceGroups={finalGroupedDevices}
                onDevicePress={handleDevicePress}
                onDeviceToggle={onDeviceToggle}
              />
            )}

            {activeTab === 'geofences' && (
              <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 120 }}>
                <GeofencesTabContent
                  geofences={geofences}
                  onGeofencePress={handleGeofencePress}
                  onToggleGeofenceActive={onToggleGeofenceActive}
                />
              </ScrollView>
            )}
          </View>
        </SafeAreaView>
      </Animated.View>
    </>
  );
}

// Componente para el contenido de la tab de dispositivos
interface DevicesTabContentProps {
  deviceGroups: DeviceGroup[];
  onDevicePress: (device: UnifiedDevice) => void;
  onDeviceToggle?: (deviceId: number, enabled: boolean) => void;
}

function DevicesTabContent({
  deviceGroups,
  onDevicePress,
  onDeviceToggle,
}: DevicesTabContentProps) {
  return (
    <View className="px-4 py-4">
      <FlatList
        data={deviceGroups}
        keyExtractor={(group) => `group-${group.id}-${group.items?.length || 0}`}
        extraData={deviceGroups} // Forzar re-render cuando cambien los grupos
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={false} // Deshabilitar para debugging
        maxToRenderPerBatch={3}
        windowSize={5}
        initialNumToRender={2}
        contentContainerStyle={{ paddingBottom: 120 }}
        renderItem={({ item: group }) => (
          <CollapsibleGroupCard
            group={group}
            onDevicePress={onDevicePress}
            onDeviceToggle={onDeviceToggle}
          />
        )}
        ListEmptyComponent={() => (
          <View className="mt-8 items-center">
            <Ionicons name="car" size={48} color="#d1d5db" />
            <Text className="mt-2 text-gray-500">No hay dispositivos disponibles</Text>
          </View>
        )}
      />
    </View>
  );
}

// Componente colapsable para cada grupo
interface CollapsibleGroupCardProps {
  group: DeviceGroup;
  onDevicePress: (device: UnifiedDevice) => void;
  onDeviceToggle?: (deviceId: number, enabled: boolean) => void;
}

function CollapsibleGroupCard({ group, onDevicePress, onDeviceToggle }: CollapsibleGroupCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [visibleDevices, setVisibleDevices] = useState(5); // Mostrar 5 dispositivos inicialmente

  const animatedHeight = React.useRef(new Animated.Value(1)).current;

  const toggleExpanded = useCallback(() => {
    setIsExpanded(!isExpanded);
    Animated.timing(animatedHeight, {
      toValue: isExpanded ? 0 : 1,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [isExpanded, animatedHeight]);

  const loadMoreDevices = useCallback(() => {
    if (group.items && visibleDevices < group.items.length) {
      setVisibleDevices((prev) => Math.min(prev + 10, group.items!.length));
    }
  }, [group.items, visibleDevices]);

  const devicesToShow = group.items?.slice(0, visibleDevices) || [];
  const hasMoreDevices = (group.items?.length || 0) > visibleDevices;

  return (
    <View className="mb-6">
      {/* Card Group Header - Clickeable para colapsar */}
      <TouchableOpacity
        className="mb-3 flex-row items-center justify-between rounded-lg bg-gradient-to-r from-blue-50 to-blue-100 p-4"
        onPress={toggleExpanded}
        activeOpacity={0.7}>
        <View className="flex-row items-center">
          <View className="mr-3 h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
            <Ionicons name="car-sport" size={16} color="white" />
          </View>
          <Text className="text-lg font-bold text-slate-800">{group.title}</Text>
        </View>

        <View className="flex-row items-center">
          <View className="mr-3 flex-row items-center rounded-full bg-white px-3 py-1 shadow-sm">
            <View className="mr-2 h-3 w-3 rounded-full bg-blue-500" />
            <Text className="text-sm font-semibold text-slate-700">
              {group.items?.length || 0} dispositivos
            </Text>
          </View>

          {/* Icono de colapsar */}
          <View className="h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm">
            <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={16} color="#64748b" />
          </View>
        </View>
      </TouchableOpacity>

      {/* Lista de dispositivos colapsable */}
      <Animated.View
        style={{
          opacity: animatedHeight,
          maxHeight: animatedHeight.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 2000], // Altura máxima estimada
          }),
          overflow: 'hidden',
        }}>
        {isExpanded && (
          <>
            {/* Lista de dispositivos */}
            {devicesToShow.map((device) => (
              <DeviceCard
                key={`device-${device.id}-${device.speed}-${device.lat}-${device.lng}`}
                device={device}
                onPress={() => onDevicePress(device)}
                onToggle={(enabled) => onDeviceToggle?.(device.id, enabled)}
              />
            ))}

            {/* Botón para cargar más dispositivos */}
            {hasMoreDevices && (
              <TouchableOpacity
                className="mx-2 my-3 flex-row items-center justify-center rounded-lg border border-blue-200 bg-blue-50 p-3"
                onPress={loadMoreDevices}
                activeOpacity={0.7}>
                <Ionicons name="add-circle-outline" size={20} color="#2563eb" />
                <Text className="ml-2 text-sm font-medium text-blue-700">
                  Cargar más ({(group.items?.length || 0) - visibleDevices} restantes)
                </Text>
              </TouchableOpacity>
            )}

            {/* Mensaje si no hay dispositivos en este grupo */}
            {(!group.items || group.items.length === 0) && (
              <View className="items-center py-8">
                <View className="mb-3 h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                  <Ionicons name="car-outline" size={24} color="#94a3b8" />
                </View>
                <Text className="text-center font-medium text-slate-500">
                  No hay dispositivos en este grupo
                </Text>
              </View>
            )}
          </>
        )}
      </Animated.View>
    </View>
  );
}

// Componente para el contenido de la tab de geocercas
interface GeofencesTabContentProps {
  geofences: Geofence[];
  onGeofencePress: (geofence: Geofence) => void;
  onToggleGeofenceActive?: (geofenceId: number, active: boolean) => Promise<boolean>;
}

function GeofencesTabContent({
  geofences,
  onGeofencePress,
  onToggleGeofenceActive,
}: GeofencesTabContentProps) {
  // Validar que geofences es un array válido
  const validGeofences = Array.isArray(geofences) ? geofences : [];

  return (
    <View className="px-4 py-4">
      {/* Lista de geocercas */}
      {validGeofences.map((geofence) => {
        // Validar que la geocerca tiene los campos necesarios
        if (!geofence || !geofence.id) {
          return null;
        }

        return (
          <GeofenceCard
            key={geofence.id}
            geofence={geofence}
            onPress={() => onGeofencePress(geofence)}
            onToggleActive={async (geofenceId: number, active: boolean) => {
              if (onToggleGeofenceActive) {
                return await onToggleGeofenceActive(geofenceId, active);
              }
              return false;
            }}
          />
        );
      })}

      {validGeofences.length === 0 && (
        <View className="mt-8 items-center">
          <Ionicons name="location" size={48} color="#d1d5db" />
          <Text className="mt-2 text-gray-500">No hay geocercas disponibles</Text>
        </View>
      )}
    </View>
  );
}

// Componente para la card individual del dispositivo
interface DeviceCardProps {
  device: UnifiedDevice;
  onPress: () => void;
  onToggle?: (enabled: boolean) => void;
}

function DeviceCard({ device, onPress, onToggle }: DeviceCardProps) {
  const { t } = useTranslation();
  const [deviceEnabled, setDeviceEnabled] = useState(true);

  // Obtener estado completo del dispositivo
  const deviceStatus = getDeviceStatusComplete(device, t);

  // Obtener icono del dispositivo
  const getDeviceIcon = () => {
    if (device.icon?.path) {
      return `${config.defaultServer}/${device.icon.path}`;
    }
    return null;
  };

  const handleToggle = (value: boolean) => {
    setDeviceEnabled(value);
    onToggle?.(value);
  };

  return (
    <View className="mb-3 rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
      {/* Layout similar a DeviceCard de flotas con 3 columnas */}
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {/* Título centrado: ID y nombre */}
        <View className="mb-3 items-center px-2">
          <Text
            className="ml-4 w-full text-left text-sm font-bold text-slate-800"
            numberOfLines={1}
            ellipsizeMode="tail">
            {device.id}.- {device.name}
          </Text>
        </View>

        {/* Layout de 3 columnas */}
        <View className="flex-row items-start">
          {/* Columna 1: Toggle + Imagen del dispositivo */}
          <View className="mr-3 items-center">
            {/* Toggle */}
            <View className="mb-2">
              <Switch
                value={deviceEnabled}
                onValueChange={handleToggle}
                trackColor={{ false: '#f3f4f6', true: '#dbeafe' }}
                thumbColor={deviceEnabled ? '#3b82f6' : '#9ca3af'}
                style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
              />
            </View>

            {/* Imagen del dispositivo */}
            <View className="h-12 w-12 items-center justify-center">
              {getDeviceIcon() ? (
                <Image
                  source={{ uri: getDeviceIcon()! }}
                  className="h-10 w-10"
                  resizeMode="contain"
                />
              ) : (
                <View className="h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
                  <Ionicons name="car" size={20} color="white" />
                </View>
              )}
            </View>
          </View>

          {/* Columna 2: Información del dispositivo */}
          <View className="mr-3 flex-1">
            {/* Estado */}
            <View className="mb-2 flex-row items-center">
              <Ionicons name="location" size={14} color={deviceStatus.status_color} />
              <Text className="ml-2 text-xs font-semibold text-slate-600">Estado:</Text>
              <Text
                className="ml-1 text-xs font-medium"
                style={{ color: deviceStatus.status_color }}>
                {deviceStatus.status_text}
              </Text>
            </View>

            {/* Última conexión */}
            <View className="mb-2 flex-row items-center">
              <Ionicons name="time-outline" size={14} color={deviceStatus.status_color} />
              <Text className="ml-2 text-xs font-semibold text-slate-600">Online:</Text>
              <Text className="ml-1 text-xs text-slate-800">{device.time}</Text>
            </View>

            {/* Dirección/Curso */}
            <View className="mb-2 flex-row items-center">
              <Ionicons name="navigate-outline" size={14} color={deviceStatus.status_color} />
              <Text className="ml-2 text-xs font-semibold text-slate-600">Se dirige al:</Text>
              <Text className="ml-1 text-xs text-slate-800">
                {getCardinalDirection(device.course)} ({device.course}°)
              </Text>
            </View>

            {/* Distancia si está disponible */}
            <View className="flex-row items-center">
              <Ionicons name="speedometer-outline" size={14} color={deviceStatus.status_color} />
              <Text className="ml-2 text-xs font-semibold text-slate-600">Distancia:</Text>
              <Text className="ml-1 text-xs text-slate-800">
                {device.total_distance} {device.unit_of_distance}
              </Text>
            </View>
          </View>

          {/* Columna 3: Círculo de velocidad */}
          <View className="items-center">
            <View
              className="h-12 w-12 items-center justify-center rounded-full border-2"
              style={{
                backgroundColor: deviceStatus.status_color + '20',
                borderColor: deviceStatus.status_color,
              }}>
              <Text className="text-sm font-bold" style={{ color: deviceStatus.status_color }}>
                {Math.round(device.speed)}
              </Text>
            </View>
            <Text className="mt-1 text-xs text-gray-500">km/h</Text>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
}
