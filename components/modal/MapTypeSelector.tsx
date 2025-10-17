import React from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface MapTypeSelectorProps {
  visible: boolean;
  currentMapType: 'standard' | 'satellite' | 'hybrid';
  onSelect: (mapType: 'standard' | 'satellite' | 'hybrid') => void;
  onClose: () => void;
}

const MAP_TYPES = [
  {
    type: 'standard' as const,
    label: 'Google Maps Standard',
    icon: 'map' as keyof typeof Ionicons.glyphMap,
  },
  {
    type: 'satellite' as const,
    label: 'Google Maps Satellite',
    icon: 'globe' as keyof typeof Ionicons.glyphMap,
  },
  {
    type: 'hybrid' as const,
    label: 'Google Maps Hybrid',
    icon: 'layers' as keyof typeof Ionicons.glyphMap,
  },
];

function MapTypeSelector({ visible, currentMapType, onSelect, onClose }: MapTypeSelectorProps) {
  const handleSelect = (mapType: 'standard' | 'satellite' | 'hybrid') => {
    onSelect(mapType);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 justify-end bg-black/50">
        <View className="rounded-t-xl bg-white">
          {/* Header */}
          <View className="border-b border-gray-200 px-4 py-3">
            <View className="flex-row items-center justify-between">
              <Text className="text-lg font-bold text-gray-800">Seleccione el Tipo de Mapa</Text>
              <TouchableOpacity onPress={onClose} className="p-1">
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Map type options */}
          <View className="px-4 py-2">
            {MAP_TYPES.map((mapTypeOption) => (
              <TouchableOpacity
                key={mapTypeOption.type}
                onPress={() => handleSelect(mapTypeOption.type)}
                className="flex-row items-center justify-between py-4">
                <View className="flex-row items-center">
                  <View className="mr-3 rounded-full bg-gray-100 p-2">
                    <Ionicons name={mapTypeOption.icon} size={20} color="#374151" />
                  </View>
                  <Text className="text-base font-medium text-gray-800">{mapTypeOption.label}</Text>
                </View>

                {currentMapType === mapTypeOption.type && (
                  <Ionicons name="checkmark-circle" size={24} color="#10b981" />
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Cancel button */}
          <View className="border-t border-gray-200 px-4 py-3">
            <TouchableOpacity onPress={onClose} className="rounded-lg bg-gray-100 py-3">
              <Text className="text-center text-base font-medium text-gray-700">Cancelar</Text>
            </TouchableOpacity>
          </View>

          {/* Safe area spacing */}
          <View className="h-6" />
        </View>
      </View>
    </Modal>
  );
}

// Optimizar el componente con React.memo
export default React.memo(MapTypeSelector);
