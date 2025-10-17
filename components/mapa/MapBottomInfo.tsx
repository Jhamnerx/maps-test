import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface MapBottomInfoProps {
  showTrails: boolean;
  mapZoom: number;
  devices: any[];
  processDeviceTail: (device: any) => any[];
  state: any;
  onRefresh: () => void;
}

export default function MapBottomInfo({
  showTrails,
  mapZoom,
  devices,
  processDeviceTail,
  state,
  onRefresh,
}: MapBottomInfoProps) {
  return (
    <>
      {/* Información de trails cuando están habilitados */}
      {showTrails && devices.length > 0 && (
        <View className="absolute bottom-32 left-4 z-30">
          <View className="rounded-lg bg-black/70 px-3 py-2">
            <Text className="text-xs font-medium text-white">
              {mapZoom >= 12
                ? `Rastros activos: ${devices.filter((d) => processDeviceTail(d).length >= 2).length}`
                : `Zoom para ver rastros: ${mapZoom}/12`}
            </Text>
          </View>
        </View>
      )}

      {/* Indicador de error */}
      {state.error && (
        <View className="absolute bottom-20 left-4 right-4 z-50">
          <View className="rounded-lg bg-red-500 px-4 py-3">
            <Text className="font-medium text-white">Error de conexión</Text>
            <Text className="text-sm text-white">{state.error.message}</Text>
            <TouchableOpacity onPress={onRefresh} className="mt-2 rounded bg-red-600 px-3 py-1">
              <Text className="text-sm text-white">Reintentar</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Indicador de estado del polling */}
      {state.isPollingActive && (
        <View className="absolute right-4 top-20 z-40">
          <View
            className={`h-3 w-3 rounded-full ${state.isPaused ? 'bg-yellow-500' : 'bg-green-500'}`}
          />
        </View>
      )}
    </>
  );
}
