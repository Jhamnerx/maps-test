import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { DeviceMetrics } from '../../services/deviceService';

interface MapTopCenterStatusProps {
  metrics: DeviceMetrics;
}

export default function MapTopCenterStatus({ metrics }: MapTopCenterStatusProps) {
  const [showModal, setShowModal] = useState(false);

  const statusInfo = [
    {
      color: 'bg-green-500',
      title: 'Online',
      value: metrics.online,
      description: 'Dispositivos conectados y activos en la plataforma',
      icon: 'wifi',
    },
    {
      color: 'bg-yellow-500',
      title: 'Detenidos',
      value: metrics.stopped,
      description: 'Dispositivos online pero sin movimiento',
      icon: 'pause-circle',
    },
    {
      color: 'bg-orange-500',
      title: 'Offline',
      value: metrics.offline,
      description: 'Dispositivos sin conexión o sin reportar datos',
      icon: 'cloud-offline',
    },
    {
      color: 'bg-green-600',
      title: 'En Movimiento',
      value: metrics.moving,
      description: 'Dispositivos activos que se están desplazando',
      icon: 'car-sport',
    },
  ];

  return (
    <>
      <SafeAreaView edges={['top']} className="absolute left-0 right-0 top-0 z-10">
        <TouchableOpacity
          onPress={() => setShowModal(true)}
          className="mt-4 flex-row items-center justify-center"
          activeOpacity={0.8}>
          {/* Estado online - Verde */}
          <View className="mx-1 h-10 w-10 items-center justify-center rounded-full bg-green-500">
            <Text className="text-sm font-bold text-white">{metrics.online}</Text>
          </View>

          {/* Estado detenidos - Amarillo */}
          <View className="mx-1 h-10 w-10 items-center justify-center rounded-full bg-yellow-500">
            <Text className="text-sm font-bold text-white">{metrics.stopped}</Text>
          </View>

          {/* Estado offline - Naranja */}
          <View className="mx-1 h-10 w-10 items-center justify-center rounded-full bg-orange-500">
            <Text className="text-sm font-bold text-white">{metrics.offline}</Text>
          </View>

          {/* Estado en movimiento - Verde oscuro */}
          <View className="mx-1 h-10 w-10 items-center justify-center rounded-full bg-green-600">
            <Text className="text-sm font-bold text-white">{metrics.moving}</Text>
          </View>
        </TouchableOpacity>
      </SafeAreaView>

      {/* Modal de información */}
      <Modal
        visible={showModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowModal(false)}>
        <TouchableOpacity
          className="flex-1 items-center justify-center bg-black/50"
          activeOpacity={1}
          onPress={() => setShowModal(false)}>
          <TouchableOpacity
            className="mx-4 w-80 rounded-lg bg-white shadow-2xl"
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}>
            {/* Header compacto */}
            <View className="rounded-t-lg bg-[#060b34] px-3 py-2">
              <View className="flex-row items-center justify-between">
                <Text className="text-base font-bold text-white">Estados</Text>
                <TouchableOpacity
                  onPress={() => setShowModal(false)}
                  className="h-6 w-6 items-center justify-center rounded-full bg-white/20">
                  <Ionicons name="close" size={14} color="white" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Content compacto */}
            <ScrollView
              style={{ maxHeight: 280 }}
              className="px-3 py-3"
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}>
              {statusInfo.map((status, index) => (
                <View key={index} className="mb-2 flex-row items-center rounded-lg bg-gray-50 p-2">
                  <View
                    className={`h-6 w-6 items-center justify-center rounded-full ${status.color} mr-2`}>
                    <Ionicons name={status.icon as any} size={12} color="white" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-semibold text-gray-800">{status.title}</Text>
                    <Text className="text-xs text-gray-500">{status.description}</Text>
                  </View>
                  <Text className="text-lg font-bold text-gray-900">{status.value}</Text>
                </View>
              ))}

              <View className="mt-2 rounded-lg bg-blue-50 p-2">
                <View className="flex-row items-center">
                  <Ionicons name="information-circle" size={16} color="#3B82F6" />
                  <Text className="ml-1 text-xs font-semibold text-blue-800">Información</Text>
                </View>
                <Text className="mt-1 text-xs text-blue-700">
                  Estados actuales de dispositivos en la aplicación.
                </Text>
              </View>
            </ScrollView>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  );
}
