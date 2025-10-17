import React from 'react';
import { Modal, View, Text, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface InfoModalProps {
  visible: boolean;
  onClose: () => void;
}

const { height } = Dimensions.get('window');

function InfoModal({ visible, onClose }: InfoModalProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-black/50" style={{ zIndex: 9999 }}>
        <View className="flex-1 justify-end">
          <View
            className="rounded-t-3xl bg-white p-6 shadow-2xl"
            style={{ maxHeight: height * 0.8, zIndex: 9999 }}>
            {/* Header */}
            <View className="mb-6 flex-row items-center justify-between">
              <Text className="text-2xl font-bold text-gray-800">Información del Mapa</Text>
              <TouchableOpacity
                onPress={onClose}
                className="h-8 w-8 items-center justify-center rounded-full bg-gray-100">
                <Ionicons name="close" size={20} color="#374151" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
              {/* Estados de dispositivos */}
              <View className="mb-6">
                <Text className="mb-4 text-lg font-semibold text-gray-800">
                  Estados de Dispositivos
                </Text>

                <View className="space-y-3">
                  <View className="flex-row items-center space-x-3">
                    <View className="h-8 w-8 items-center justify-center rounded-full bg-green-500">
                      <Text className="text-sm font-bold text-white">2</Text>
                    </View>
                    <Text className="text-gray-700">Dispositivos en línea</Text>
                  </View>

                  <View className="flex-row items-center space-x-3">
                    <View className="h-8 w-8 items-center justify-center rounded-full bg-yellow-500">
                      <Text className="text-sm font-bold text-white">8</Text>
                    </View>
                    <Text className="text-gray-700">Dispositivos con advertencias</Text>
                  </View>

                  <View className="flex-row items-center space-x-3">
                    <View className="h-8 w-8 items-center justify-center rounded-full bg-orange-500">
                      <Text className="text-sm font-bold text-white">0</Text>
                    </View>
                    <Text className="text-gray-700">Dispositivos sin conexión</Text>
                  </View>

                  <View className="flex-row items-center space-x-3">
                    <View className="h-8 w-8 items-center justify-center rounded-full bg-red-500">
                      <Text className="text-sm font-bold text-white">11</Text>
                    </View>
                    <Text className="text-gray-700">Dispositivos con alertas</Text>
                  </View>
                </View>
              </View>

              {/* Controles del mapa */}
              <View className="mb-6">
                <Text className="mb-4 text-lg font-semibold text-gray-800">Controles del Mapa</Text>

                <View className="space-y-3">
                  <View className="flex-row items-center space-x-3">
                    <Ionicons name="locate" size={20} color="#060b34" />
                    <Text className="text-gray-700">
                      Mi ubicación - Centrar en tu posición actual
                    </Text>
                  </View>
                  |
                  <View className="flex-row items-center space-x-3">
                    <Ionicons name="refresh" size={20} color="#060b34" />
                    <Text className="text-gray-700">Recargar - Actualizar datos del mapa</Text>
                  </View>
                  <View className="flex-row items-center space-x-3">
                    <Ionicons name="layers-outline" size={20} color="#060b34" />
                    <Text className="text-gray-700">Tipo de mapa - Cambiar vista del mapa</Text>
                  </View>
                  <View className="flex-row items-center space-x-3">
                    <Ionicons name="git-network-outline" size={20} color="#060b34" />
                    <Text className="text-gray-700">Clusters - Agrupar marcadores cercanos</Text>
                  </View>
                  <View className="flex-row items-center space-x-3">
                    <Ionicons name="scan-outline" size={20} color="#060b34" />
                    <Text className="text-gray-700">Centrar cámara - Ajustar vista del mapa</Text>
                  </View>
                  <View className="flex-row items-center space-x-3">
                    <Ionicons name="location-outline" size={20} color="#060b34" />
                    <Text className="text-gray-700">
                      Geocercas - Mostrar/ocultar zonas delimitadas
                    </Text>
                  </View>
                  <View className="flex-row items-center space-x-3">
                    <Ionicons name="text-outline" size={20} color="#060b34" />
                    <Text className="text-gray-700">
                      Nombres - Mostrar/ocultar nombres de dispositivos
                    </Text>
                  </View>
                  <View className="flex-row items-center space-x-3">
                    <Ionicons name="trail-sign-outline" size={20} color="#060b34" />
                    <Text className="text-gray-700">Rutas - Mostrar/ocultar trayectorias</Text>
                  </View>
                  <View className="flex-row items-center space-x-3">
                    <Ionicons name="car-sport-outline" size={20} color="#060b34" />
                    <Text className="text-gray-700">
                      Tráfico - Mostrar/ocultar información de tráfico
                    </Text>
                  </View>
                </View>
              </View>

              {/* Estadísticas */}
              <View className="mb-4">
                <Text className="mb-4 text-lg font-semibold text-gray-800">
                  Estadísticas Generales
                </Text>

                <View className="rounded-lg bg-gray-50 p-4">
                  <View className="flex-row justify-between">
                    <Text className="text-gray-600">Total de dispositivos:</Text>
                    <Text className="font-semibold text-gray-800">21</Text>
                  </View>
                  <View className="mt-2 flex-row justify-between">
                    <Text className="text-gray-600">Última actualización:</Text>
                    <Text className="font-semibold text-gray-800">Hace 2 min</Text>
                  </View>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// Optimizar el componente con React.memo para evitar re-renderizados innecesarios
export default React.memo(InfoModal);
