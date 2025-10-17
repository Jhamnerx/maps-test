import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface MapTopLeftControlsProps {
  onSidebarPress: () => void;
  onSharePress: () => void;
}

export default function MapTopLeftControls({
  onSidebarPress,
  onSharePress,
}: MapTopLeftControlsProps) {
  return (
    <SafeAreaView edges={['top']} className="absolute left-4 top-0 z-20">
      <View className="mt-4">
        {/* Botón sidebar */}
        <TouchableOpacity
          onPress={onSidebarPress}
          className="mb-1 h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg"
          style={{ elevation: 5 }}>
          <Ionicons name="menu" size={20} color="#060b34" />
        </TouchableOpacity>

        {/* Botón compartir */}
        <TouchableOpacity
          onPress={onSharePress}
          className="mb-1 h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg"
          style={{ elevation: 5 }}>
          <Ionicons name="share-social" size={20} color="#060b34" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
