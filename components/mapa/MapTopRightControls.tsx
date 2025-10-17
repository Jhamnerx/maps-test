import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import CustomIcon from '../CustomIcon';

interface MapTopRightControlsProps {
  isGettingLocation: boolean;
  isLoading: boolean;
  showClusters: boolean;
  showGeofences: boolean;
  showMarkerNames: boolean;
  showTrails: boolean;
  showTraffic: boolean;
  onMyLocationPress: () => void;
  onRefreshPress: () => void;
  onMapTypePress: () => void;
  onClustersToggle: () => void;
  onCenterCameraPress: () => void;
  onGeofencesToggle: () => void;
  onMarkerNamesToggle: () => void;
  onTrailsToggle: () => void;
  onTrafficToggle: () => void;
}

export default function MapTopRightControls({
  isGettingLocation,
  isLoading,
  showClusters,
  showGeofences,
  showMarkerNames,
  showTrails,
  showTraffic,
  onMyLocationPress,
  onRefreshPress,
  onMapTypePress,
  onClustersToggle,
  onCenterCameraPress,
  onGeofencesToggle,
  onMarkerNamesToggle,
  onTrailsToggle,
  onTrafficToggle,
}: MapTopRightControlsProps) {
  return (
    <SafeAreaView edges={['top']} className="absolute right-4 top-0 z-20">
      <View className="mt-4 space-y-3">
        {/* Mi ubicación */}
        <TouchableOpacity
          onPress={onMyLocationPress}
          disabled={isGettingLocation}
          className={`mb-1 h-10 w-10 items-center justify-center rounded-full shadow-lg ${
            isGettingLocation ? 'bg-gray-300' : 'bg-white'
          }`}
          style={{ elevation: 10, zIndex: 1000 }}>
          <Ionicons
            name={isGettingLocation ? 'hourglass' : 'locate'}
            size={20}
            color={isGettingLocation ? '#888' : '#060b34'}
          />
        </TouchableOpacity>

        {/* Recargar */}
        <TouchableOpacity
          onPress={onRefreshPress}
          disabled={isLoading}
          className={`mb-1 h-10 w-10 items-center justify-center rounded-full shadow-lg ${
            isLoading ? 'bg-gray-300' : 'bg-white'
          }`}
          style={{ elevation: 5 }}>
          <Ionicons
            name={isLoading ? 'hourglass' : 'refresh'}
            size={20}
            color={isLoading ? '#888' : '#060b34'}
          />
        </TouchableOpacity>

        {/* Tipo de mapa */}
        <TouchableOpacity
          onPress={onMapTypePress}
          className="mb-1 h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg"
          style={{ elevation: 5 }}>
          <Ionicons name="layers-outline" size={20} color="#060b34" />
        </TouchableOpacity>

        {/* Clusters */}
        <TouchableOpacity
          onPress={onClustersToggle}
          className={`mb-1 h-10 w-10 items-center justify-center rounded-full shadow-lg ${
            showClusters ? 'bg-[#060b34]' : 'bg-white'
          }`}
          style={{ elevation: 5 }}>
          <CustomIcon name="grouping" size={20} color={showClusters ? 'white' : '#060b34'} />
        </TouchableOpacity>

        {/* Centrar cámara */}
        <TouchableOpacity
          onPress={onCenterCameraPress}
          className="mb-1 h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg"
          style={{ elevation: 5 }}>
          <CustomIcon name="fitbounds" size={20} color="#060b34" />
        </TouchableOpacity>

        {/* Geocercas */}
        <TouchableOpacity
          onPress={onGeofencesToggle}
          className={`mb-1 h-10 w-10 items-center justify-center rounded-full shadow-lg ${
            showGeofences ? 'bg-[#060b34]' : 'bg-white'
          }`}
          style={{ elevation: 5 }}>
          <CustomIcon name="geofence" size={20} color={showGeofences ? 'white' : '#060b34'} />
        </TouchableOpacity>

        {/* Nombres de marcadores */}
        <TouchableOpacity
          onPress={onMarkerNamesToggle}
          className={`mb-1 h-10 w-10 items-center justify-center rounded-full shadow-lg ${
            showMarkerNames ? 'bg-[#060b34]' : 'bg-white'
          }`}
          style={{ elevation: 5 }}>
          <CustomIcon name="show-names2" size={20} color={showMarkerNames ? 'white' : '#060b34'} />
        </TouchableOpacity>

        {/* Trails/Rutas */}
        <TouchableOpacity
          onPress={onTrailsToggle}
          className={`mb-1 h-10 w-10 items-center justify-center rounded-full shadow-lg ${
            showTrails ? 'bg-[#060b34]' : 'bg-white'
          }`}
          style={{ elevation: 5 }}>
          <CustomIcon name="show-trail" size={20} color={showTrails ? 'white' : '#060b34'} />
        </TouchableOpacity>

        {/* Tráfico */}
        <TouchableOpacity
          onPress={onTrafficToggle}
          className={`mb-1 h-10 w-10 items-center justify-center rounded-full shadow-lg ${
            showTraffic ? 'bg-[#060b34]' : 'bg-white'
          }`}
          style={{ elevation: 5 }}>
          <CustomIcon name="traffic" size={20} color={showTraffic ? 'white' : '#060b34'} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
