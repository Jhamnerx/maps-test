import React from 'react';
import { View, Text, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface DevicesInfoModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function DevicesInfoModal({ visible, onClose }: DevicesInfoModalProps) {
  const statusColors = [
    {
      status: 'En Movimiento',
      color: '#059669',
      icon: 'car-sport',
      description: 'Dispositivo en movimiento activo',
    },
    {
      status: 'Detenido',
      color: '#d97706',
      icon: 'pause-circle',
      description: 'Dispositivo parado pero conectado',
    },
    {
      status: 'Ralentí del motor',
      color: '#ea580c',
      icon: 'flash',
      description: 'Motor encendido en ralentí',
    },
    {
      status: 'Desconectado',
      color: '#dc2626',
      icon: 'cellular',
      description: 'Sin señal o sin cobertura',
    },
  ];

  const additionalInfo = [
    {
      icon: 'key',
      title: 'Estado del Encendido',
      description: 'Indica si el motor del vehículo está encendido o apagado',
    },
    {
      icon: 'wifi',
      title: 'Estado de la Señal del GPS',
      description: 'Muestra la calidad de la conexión GPS del dispositivo',
    },
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}>
      <View className="flex-1 bg-gradient-to-b from-blue-50 to-white">
        {/* Header mejorado */}
        <View className="border-b border-slate-200 bg-white px-6 py-5 shadow-md">
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <View className="mb-2 flex-row items-center">
                <View className="mr-3 rounded-full bg-blue-100 p-3 shadow-sm">
                  <Ionicons name="information-circle" size={24} color="#2563eb" />
                </View>
                <Text className="text-xl font-bold text-slate-800">Leyenda</Text>
              </View>
              <Text className="ml-14 text-sm text-slate-600">
                Información sobre estados y colores
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              className="ml-4 h-11 w-11 items-center justify-center rounded-full bg-slate-100 shadow-sm">
              <Ionicons name="close" size={20} color="#64748b" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Contenido mejorado */}
        <ScrollView className="flex-1 p-6">
          {/* Nota importante mejorada */}
          <View className="mb-6 rounded-xl border-2 border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-5 shadow-sm">
            <View className="mb-3 flex-row items-center">
              <Ionicons name="warning" size={22} color="#d97706" />
              <Text className="ml-3 text-lg font-bold text-amber-700">Importante</Text>
            </View>
            <Text className="text-base text-amber-700">
              Si tiene un dispositivo con icono Flecha los colores pueden variar
            </Text>
          </View>

          {/* Estados de color */}
          <View className="mb-6">
            <Text className="mb-4 text-lg font-bold text-slate-800">
              Estados de los Dispositivos
            </Text>

            {statusColors.map((item, index) => (
              <View key={index} className="mb-4 flex-row items-center">
                <View
                  className="mr-4 h-8 w-8 items-center justify-center rounded-full"
                  style={{ backgroundColor: item.color }}>
                  <View className="h-6 w-6 rounded-full bg-white" />
                </View>
                <View className="flex-1">
                  <Text className="font-semibold text-slate-800">{item.status}</Text>
                  <Text className="text-sm text-slate-600">{item.description}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Información adicional */}
          <View className="mb-6">
            <Text className="mb-4 text-lg font-bold text-slate-800">Información Adicional</Text>

            {additionalInfo.map((item, index) => (
              <View key={index} className="mb-4 flex-row items-start">
                <View className="mr-4 mt-1 h-8 w-8 items-center justify-center rounded-full bg-slate-100">
                  <Ionicons
                    name={item.icon as keyof typeof Ionicons.glyphMap}
                    size={16}
                    color="#64748b"
                  />
                </View>
                <View className="flex-1">
                  <Text className="font-semibold text-slate-800">{item.title}</Text>
                  <Text className="text-sm text-slate-600">{item.description}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Sección de ayuda */}
          <View className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4">
            <View className="mb-3 flex-row items-center">
              <Ionicons name="help-circle" size={20} color="#2563eb" />
              <Text className="ml-2 font-semibold text-blue-700">Ayuda</Text>
            </View>
            <Text className="mb-2 text-sm text-blue-600">
              • Los colores indican el estado actual del dispositivo
            </Text>
            <Text className="mb-2 text-sm text-blue-600">
              • La información se actualiza en tiempo real
            </Text>
            <Text className="mb-2 text-sm text-blue-600">
              • Puedes filtrar dispositivos por estado usando los filtros superiores
            </Text>
            <Text className="text-sm text-blue-600">
              • Toca un dispositivo para ver más detalles
            </Text>
          </View>

          {/* Información de soporte */}
          <View className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4">
            <View className="mb-3 flex-row items-center">
              <Ionicons name="headset" size={20} color="#059669" />
              <Text className="ml-2 font-semibold text-green-700">Soporte Técnico</Text>
            </View>
            <Text className="text-sm text-green-600">
              Si tienes problemas con algún dispositivo o necesitas ayuda adicional, contacta a
              nuestro equipo de soporte técnico.
            </Text>
          </View>
        </ScrollView>

        {/* Botón de cerrar mejorado */}
        <View className="border-t border-slate-200 bg-white p-6">
          <TouchableOpacity
            onPress={onClose}
            className="items-center rounded-xl bg-blue-600 py-4 shadow-lg"
            style={{ elevation: 4 }}>
            <Text className="text-base font-semibold text-white">Entendido</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
