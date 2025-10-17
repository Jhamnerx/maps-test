import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import type { UnifiedDevice } from '../../models/Device';

interface DeviceTrackingWidgetsProps {
  device: UnifiedDevice;
  onEventPress: () => void;
  bottomSheetPosition?: number;
}

export default function DeviceTrackingWidgets({
  device,
  onEventPress,
  bottomSheetPosition = 0,
}: DeviceTrackingWidgetsProps) {
  const dynamicBottomPosition = bottomSheetPosition + 5;

  return (
    <View style={[styles.container, { bottom: dynamicBottomPosition }]}>
      {/* Widget de Velocidad */}
      <View style={[styles.widget, styles.speedWidget]}>
        <Text style={styles.widgetValue}>{Math.round(device.speed)}</Text>
        <Text style={styles.widgetLabel}>kph</Text>
      </View>

      {/* Widget de Rumbo con brújula rotativa */}
      <View style={[styles.widget, styles.directionWidget]}>
        <Image
          source={require('../../assets/images/brujula.png')}
          style={[styles.compassImage, { transform: [{ rotate: `${device.course}deg` }] }]}
          resizeMode="contain"
        />
      </View>

      {/* Widget de SOS con imagen */}
      <TouchableOpacity
        style={[styles.widget, styles.eventWidget]}
        onPress={onEventPress}
        activeOpacity={0.8}>
        <Image
          source={require('../../assets/images/sos.png')}
          style={styles.sosImage}
          resizeMode="contain"
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 16,

    flexDirection: 'row', // Orientación horizontal
    gap: 12, // Espacio entre widgets
  },
  widget: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  speedWidget: {
    backgroundColor: '#ffffff',
  },
  widgetValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    lineHeight: 20,
  },
  widgetLabel: {
    fontSize: 10,
    color: '#666',
    fontWeight: '500',
  },
  directionWidget: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 8,
  },
  compassImage: {
    width: 40,
    height: 40,
  },
  eventWidget: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 8,
  },
  sosImage: {
    width: 35,
    height: 35,
  },
});
