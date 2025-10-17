import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Switch } from 'react-native';
import { Ionicons, FontAwesome6 } from '@expo/vector-icons';
import { Lucide } from '@react-native-vector-icons/lucide';
import { Geofence } from '../../models/Geofence';

interface GeofenceCardProps {
  geofence: Geofence;
  onPress: () => void;
  onToggleActive: (geofenceId: number, active: boolean) => Promise<boolean>;
}

export default function GeofenceCard({ geofence, onPress, onToggleActive }: GeofenceCardProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [isActive, setIsActive] = useState(geofence.active === 1);

  const handleToggle = async (value: boolean) => {
    if (isUpdating) return;

    setIsUpdating(true);
    try {
      const success = await onToggleActive(geofence.id, value);
      if (success) {
        setIsActive(value);
      } else {
        setIsActive(!value);
      }
    } catch (error) {
      console.error('Error toggleando geocerca:', error);
      setIsActive(!value);
    } finally {
      setIsUpdating(false);
    }
  };

  const renderGeofenceIcon = () => {
    const iconColor = geofence.polygon_color || '#3b82f6';
    const size = 24;

    switch (geofence.type) {
      case 'polygon':
        return <FontAwesome6 name="draw-polygon" size={size} color={iconColor} />;
      case 'circle':
        return <Lucide name="circle" size={size} color={iconColor} />;
      default:
        return <Ionicons name="location-outline" size={size} color={iconColor} />;
    }
  };

  const getStatusInfo = () => {
    if (isActive) {
      return {
        color: '#10b981',
        text: 'Activa',
        bgColor: '#dcfce7',
        borderColor: '#10b981',
      };
    }
    return {
      color: '#ef4444',
      text: 'Inactiva',
      bgColor: '#fee2e2',
      borderColor: '#ef4444',
    };
  };

  const statusInfo = getStatusInfo();

  return (
    <TouchableOpacity
      onPress={isActive ? onPress : undefined}
      className="mb-4 rounded-xl bg-white shadow-md"
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        borderWidth: 1,
        borderColor: isActive ? `${geofence.polygon_color}30` : '#f1f5f9',
        opacity: isActive ? 1 : 0.6,
      }}
      activeOpacity={isActive ? 0.8 : 1}
      disabled={!isActive}>
      {/* Header con gradiente sutil */}
      <View
        className="rounded-t-xl px-4 py-3"
        style={{
          backgroundColor: isActive ? `${geofence.polygon_color}08` : '#f8fafc',
        }}>
        <View className="flex-row items-center justify-between">
          {/* Icono y nombre */}
          <View className="flex-1 flex-row items-center">
            <View
              className="mr-3 h-12 w-12 items-center justify-center rounded-xl"
              style={{
                backgroundColor: `${geofence.polygon_color}15`,
                borderWidth: 1,
                borderColor: `${geofence.polygon_color}30`,
              }}>
              {renderGeofenceIcon()}
            </View>

            <View className="flex-1">
              <Text className="text-lg font-bold text-gray-900" numberOfLines={1}>
                {geofence.name}
              </Text>
              <Text className="text-sm font-medium capitalize text-gray-500">
                {geofence.type === 'polygon' ? 'Polígono' : 'Círculo'}
              </Text>
            </View>
          </View>

          {/* Switch mejorado */}
          <View className="ml-3">
            <Switch
              value={isActive}
              onValueChange={handleToggle}
              disabled={isUpdating}
              trackColor={{
                false: '#e2e8f0',
                true: `${geofence.polygon_color}40`,
              }}
              thumbColor={isActive ? geofence.polygon_color : '#94a3b8'}
              style={{
                transform: [{ scaleX: 1.1 }, { scaleY: 1.1 }],
              }}
            />
          </View>
        </View>
      </View>

      {/* Contenido principal */}
      <View className="px-4 pb-4">
        {/* Estado */}
        <View className="mb-3 flex-row items-center">
          <View
            className="mr-3 rounded-full px-3 py-1"
            style={{
              backgroundColor: statusInfo.bgColor,
              borderWidth: 1,
              borderColor: statusInfo.borderColor + '40',
            }}>
            <Text className="text-xs font-bold" style={{ color: statusInfo.color }}>
              {statusInfo.text}
            </Text>
          </View>

          {/* Límite de velocidad */}
          {geofence.speed_limit && geofence.speed_limit > 0 ? (
            <View className="flex-row items-center rounded-full bg-blue-50 px-3 py-1">
              <Ionicons name="speedometer-outline" size={14} color="#3b82f6" />
              <Text className="ml-1 text-xs font-semibold text-blue-600">
                {String(geofence.speed_limit)} km/h
              </Text>
            </View>
          ) : null}

          {/* Indicador de carga */}
          {isUpdating && (
            <View className="ml-3 rounded-full bg-amber-50 px-2 py-1">
              <Ionicons name="hourglass-outline" size={14} color="#f59e0b" />
            </View>
          )}
        </View>

        {/* Footer con flecha */}
        <View className="flex-row items-center justify-between">
          <Text className="text-xs font-medium text-gray-400">
            {isActive ? 'Toca para ver en el mapa' : 'Activa la geocerca para ver en el mapa'}
          </Text>
          <View
            className="rounded-full p-1"
            style={{
              backgroundColor: `${geofence.polygon_color}15`,
              opacity: isActive ? 1 : 0.5,
            }}>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={geofence.polygon_color}
              style={{ opacity: isActive ? 1 : 0.5 }}
            />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}
