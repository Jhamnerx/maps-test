import React from 'react';
import { Slot } from 'expo-router';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

export default function AuthLayout() {
  return (
    <View className="flex-1 bg-brand-primary">
      <StatusBar style="dark" backgroundColor="#060b34" />
      <View className="flex-1 bg-slate-900">
        <Slot />
      </View>
    </View>
  );
}
