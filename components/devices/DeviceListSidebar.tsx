import React, { useState, useEffect, useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import CheckBox from 'expo-checkbox';
import { Device, DeviceGroup } from '../../models/Polling';
import { useDeviceStatusComplete } from '../../utils/deviceHelpers';

const screenWidth = Dimensions.get('window').width;

interface DeviceListSidebarProps {
  visible: boolean;
  onClose: () => void;
  devices: Device[];
  onDevicePress: (device: Device) => void;
  onToggleDevice: (deviceId: number) => void;
  selectedDeviceIds?: number[];
}

export default function DeviceListSidebar({
  visible,
  onClose,
  devices = [],
  onDevicePress,
  onToggleDevice,
  selectedDeviceIds = [],
}: DeviceListSidebarProps) {
  const [slideAnim] = useState(new Animated.Value(-screenWidth * 0.85));
  const [activeTab, setActiveTab] = useState<'devices' | 'geofences'>('devices');

  // Función para obtener el estado real del dispositivo basado en icon_color (igual que flotas)
  const getDeviceStatus = (device: Device) => {
    const currentColor = device.icon_color;
    const colorMapping = device.icon_colors;

    // Buscar qué estado corresponde al color actual
    if (colorMapping) {
      for (const [status, color] of Object.entries(colorMapping)) {
        if (color === currentColor) {
          return status;
        }
      }
    }

    // Si no encontramos correspondencia, usar el valor de online como fallback
    return device.online;
  };

  const getStatusTitle = (status: string) => {
    switch (status) {
      case 'online':
        return 'En línea';
      case 'moving':
        return 'En movimiento';
      case 'stopped':
        return 'Detenidos';
      case 'offline':
        return 'Fuera de línea';
      case 'ack':
        return 'ACK';
      default:
        return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };

  // Agrupar dispositivos siguiendo la misma lógica que flotas
  const groupedDevices = useMemo(() => {
    console.log('DeviceListSidebar - dispositivos recibidos:', devices.length);
    const groups: DeviceGroup[] = [];

    // Crear grupos por estado
    const statusGroups: { [key: string]: Device[] } = {};

    devices.forEach((device) => {
      const status = getDeviceStatus(device);
      if (!statusGroups[status]) {
        statusGroups[status] = [];
      }
      statusGroups[status].push(device);
    });

    console.log(
      'DeviceListSidebar - grupos por estado:',
      Object.keys(statusGroups).map((k) => `${k}: ${statusGroups[k].length}`)
    );

    // Convertir a formato DeviceGroup con IDs únicos
    let groupIdCounter = 1;
    Object.entries(statusGroups).forEach(([status, deviceList]) => {
      if (deviceList.length > 0) {
        groups.push({
          id: groupIdCounter++,
          title: getStatusTitle(status),
          items: deviceList,
        });
      }
    });

    // Agregar grupo "Todos los dispositivos" al principio
    if (devices.length > 0) {
      groups.unshift({
        id: 0,
        title: `Todos los dispositivos`,
        items: devices,
      });
    }

    console.log('DeviceListSidebar - grupos finales:', groups.length);
    return groups;
  }, [devices]);

  useEffect(() => {
    if (visible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -screenWidth * 0.85,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideAnim]);

  const handleDeviceCardPress = (device: Device) => {
    onDevicePress(device);
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      {/* Overlay */}
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        {/* Sidebar */}
        <Animated.View
          style={[
            styles.sidebar,
            {
              transform: [{ translateX: slideAnim }],
            },
          ]}>
          <TouchableOpacity activeOpacity={1}>
            <SafeAreaView edges={['top', 'bottom']} style={styles.sidebarContent}>
              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.headerTitle}>Grupos y Dispositivos</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <Ionicons name="close" size={24} color="#060b34" />
                </TouchableOpacity>
              </View>

              {/* Tabs */}
              <View style={styles.tabContainer}>
                <TouchableOpacity
                  style={[styles.tab, activeTab === 'devices' && styles.activeTab]}
                  onPress={() => setActiveTab('devices')}>
                  <Text style={[styles.tabText, activeTab === 'devices' && styles.activeTabText]}>
                    Dispositivos
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.tab, activeTab === 'geofences' && styles.activeTab]}
                  onPress={() => setActiveTab('geofences')}>
                  <Text style={[styles.tabText, activeTab === 'geofences' && styles.activeTabText]}>
                    Geocercas
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Contenido según tab activa */}
              {activeTab === 'devices' ? (
                <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                  {groupedDevices.length > 0 ? (
                    groupedDevices.map((group, index) => (
                      <SidebarGroupCard
                        key={`group-${group.id}-${index}`}
                        group={group}
                        onDevicePress={handleDeviceCardPress}
                        onToggleDevice={onToggleDevice}
                        selectedDeviceIds={selectedDeviceIds}
                      />
                    ))
                  ) : (
                    <View style={styles.emptyContainer}>
                      <Text style={styles.emptyText}>Sin dispositivos</Text>
                      <Text style={styles.emptySubtext}>
                        No se encontraron dispositivos disponibles
                      </Text>
                    </View>
                  )}
                </ScrollView>
              ) : (
                /* Tab de Geocercas */
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>Geocercas</Text>
                  <Text style={styles.emptySubtext}>Próximamente</Text>
                </View>
              )}
            </SafeAreaView>
          </TouchableOpacity>
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
}

// Componente SidebarGroupCard adaptado para el sidebar
function SidebarGroupCard({
  group,
  onDevicePress,
  onToggleDevice,
  selectedDeviceIds,
}: {
  group: DeviceGroup;
  onDevicePress: (device: Device) => void;
  onToggleDevice: (deviceId: number) => void;
  selectedDeviceIds: number[];
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const totalDevices = group.items?.length || 0;

  return (
    <View style={styles.groupCard}>
      {/* Header del grupo */}
      <TouchableOpacity onPress={() => setIsExpanded(!isExpanded)} style={styles.groupHeader}>
        <View style={styles.groupInfo}>
          <View style={styles.groupIconContainer}>
            <Ionicons name="car-sport" size={16} color="white" />
          </View>
          <Text style={styles.groupTitle}>{group.title}</Text>
        </View>

        <View style={styles.groupStats}>
          <Text style={styles.groupCount}>{totalDevices}</Text>
          <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={20} color="#64748b" />
        </View>
      </TouchableOpacity>

      {/* Lista de dispositivos */}
      {isExpanded && group.items && group.items.length > 0 && (
        <View style={styles.devicesContainer}>
          {group.items.map((device, deviceIndex) => (
            <SidebarDeviceCard
              key={`device-${device.id}-${deviceIndex}`}
              device={device}
              onPress={() => onDevicePress(device)}
              onToggleDevice={onToggleDevice}
              isSelected={selectedDeviceIds.includes(device.id)}
            />
          ))}
        </View>
      )}

      {/* Mensaje si no hay dispositivos */}
      {isExpanded && (!group.items || group.items.length === 0) && (
        <View style={styles.emptyDevicesContainer}>
          <Ionicons name="car-outline" size={24} color="#94a3b8" />
          <Text style={styles.emptyDevicesText}>No hay dispositivos en este grupo</Text>
        </View>
      )}
    </View>
  );
}

// Componente SidebarDeviceCard simplificado para el sidebar
function SidebarDeviceCard({
  device,
  onPress,
  onToggleDevice,
  isSelected,
}: {
  device: Device;
  onPress: () => void;
  onToggleDevice: (deviceId: number) => void;
  isSelected: boolean;
}) {
  const getDeviceStatusComplete = useDeviceStatusComplete();

  // Convertir el device a DeviceStatusData
  const deviceStatusData = {
    online: device.online,
    icon_color: device.icon_color,
    icon_colors: device.icon_colors as Record<string, string>,
  };

  const deviceStatus = getDeviceStatusComplete(deviceStatusData);

  return (
    <View style={styles.deviceCard}>
      {/* Checkbox */}
      <View style={styles.checkboxContainer}>
        <CheckBox
          value={isSelected}
          onValueChange={() => onToggleDevice(device.id)}
          color={isSelected ? '#060b34' : undefined}
        />
      </View>

      {/* Contenido principal del dispositivo */}
      <TouchableOpacity style={styles.deviceContent} onPress={onPress}>
        {/* Ícono de vehículo con color de estado */}
        <View style={styles.deviceIconContainer}>
          <View style={[styles.deviceIcon, { backgroundColor: deviceStatus.status_color }]}>
            <Ionicons name="car" size={16} color="white" />
          </View>
        </View>

        {/* Información del dispositivo */}
        <View style={styles.deviceInfo}>
          <Text style={styles.deviceName} numberOfLines={1}>
            {device.name}
          </Text>

          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: deviceStatus.status_color }]} />
            <Text style={styles.statusText}>{deviceStatus.status_text}</Text>
          </View>

          <Text style={styles.deviceDetail} numberOfLines={1}>
            Últ. Conexión: {device.time}
          </Text>

          <Text style={styles.deviceDetail} numberOfLines={1}>
            Se dirige al ↗ NE
          </Text>

          {device.address && (
            <Text style={styles.addressText} numberOfLines={1}>
              {device.address}
            </Text>
          )}
        </View>

        {/* Velocidad */}
        <View style={styles.speedContainer}>
          <Text style={styles.speedValue}>{device.speed}</Text>
          <Text style={styles.speedUnit}>kph</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  sidebar: {
    width: screenWidth * 0.85,
    height: '100%',
    backgroundColor: 'white',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },
  sidebarContent: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
    backgroundColor: '#f8f9fa',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#060b34',
  },
  closeButton: {
    padding: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
    backgroundColor: '#f8f9fa',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#060b34',
  },
  tabText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#060b34',
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
    padding: 8,
  },
  groupCard: {
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    backgroundColor: 'white',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f1f3f4',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  groupInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  groupIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#060b34',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  groupTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#060b34',
    flex: 1,
  },
  groupStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  groupCount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#060b34',
    marginRight: 4,
    backgroundColor: 'white',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  devicesContainer: {
    backgroundColor: 'white',
  },
  deviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    backgroundColor: 'white',
  },
  checkboxContainer: {
    paddingLeft: 12,
    paddingRight: 8,
    paddingVertical: 12,
  },
  deviceContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 12,
    paddingVertical: 12,
  },
  deviceIconContainer: {
    marginRight: 8,
  },
  deviceIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  statusText: {
    fontSize: 10,
    color: '#666',
    fontWeight: '500',
  },
  deviceDetail: {
    fontSize: 10,
    color: '#888',
    marginBottom: 1,
  },
  addressText: {
    fontSize: 10,
    color: '#888',
  },
  speedContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  speedValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
  },
  speedUnit: {
    fontSize: 8,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
  },
  emptyDevicesContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptyDevicesText: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
});
