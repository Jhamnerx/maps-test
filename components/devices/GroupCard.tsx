import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DeviceGroup } from '../../models/Device';
import DeviceCard from './DeviceCard';

interface GroupCardProps {
  group: DeviceGroup;
  onDevicePress?: (deviceId: string) => void;
}

export default function GroupCard({ group, onDevicePress }: GroupCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  // Solo contar total de dispositivos
  const totalDevices = group.items?.length || 0;

  return (
    <View
      className="mb-4 rounded-2xl border border-slate-200 bg-white shadow-xl"
      style={{ elevation: 6 }}>
      {/* Header del grupo */}
      <TouchableOpacity
        onPress={() => setIsExpanded(!isExpanded)}
        className="mx-1 flex-row items-center justify-between rounded-t-2xl bg-gradient-to-r from-blue-50 to-blue-100 py-5">
        {/* Información del grupo */}
        <View className="flex-1">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <View className="mr-4 h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-md">
                <Ionicons name="car-sport" size={20} color="white" />
              </View>
              <Text className="text-xl font-bold text-slate-800">{group.title}</Text>
            </View>

            {/* Total de dispositivos alineado a la derecha */}
            <View className="mr-4 flex-row items-center rounded-full bg-white px-4 py-2 shadow-md">
              <View className="mr-3 h-4 w-4 rounded-full bg-blue-500" />
              <Text className="text-sm font-semibold text-slate-700">
                {totalDevices} dispositivos
              </Text>
            </View>
          </View>
        </View>

        {/* Icono de expandir/contraer con más resaltado */}
        <View
          className="ml-4 h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white shadow-lg"
          style={{ elevation: 4 }}>
          <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={24} color="#64748b" />
        </View>
      </TouchableOpacity>

      {/* Lista de dispositivos */}
      {isExpanded && group.items && group.items.length > 0 && (
        <View className="p-1">
          {group.items.map((device) => (
            <DeviceCard
              key={device.id}
              device={device}
              onPress={() => onDevicePress?.(device.id.toString())}
            />
          ))}
        </View>
      )}

      {/* Mensaje si no hay dispositivos */}
      {isExpanded && (!group.items || group.items.length === 0) && (
        <View className="p-2">
          <View className="items-center py-8">
            <View className="mb-3 h-16 w-16 items-center justify-center rounded-full bg-slate-100">
              <Ionicons name="car-outline" size={32} color="#94a3b8" />
            </View>
            <Text className="text-center font-medium text-slate-500">
              No hay dispositivos en este grupo
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}
