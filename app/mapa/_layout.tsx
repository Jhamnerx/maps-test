import React from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { TrackingProvider } from '../../contexts/TrackingContext';

export default function MapaLayout() {
  return (
    <TrackingProvider>
      <View className="flex-1 bg-brand-primary">
        <StatusBar style="dark" backgroundColor="#060b34" />
        <Stack>
          <Stack.Screen name="index" options={{ headerShown: false }} />
        </Stack>
      </View>
    </TrackingProvider>
  );
}
