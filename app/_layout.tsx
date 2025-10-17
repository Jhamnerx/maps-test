import '../global.css';
import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';
// Importar i18n para inicializarlo
import '../utils/i18n';
// Importar el DevicesProvider global
import { DevicesProvider } from '../contexts/DevicesContext';
// Importar el manejador de errores
import { setupErrorHandler } from '../utils/errorHandler';

function InitializationWrapper({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Configurar manejador de errores global
        setupErrorHandler();
        console.log('✅ Manejador de errores configurado');

        // Solicitar permisos de ubicación al iniciar la app
        console.log('📍 Solicitando permisos de ubicación...');
        await Location.requestForegroundPermissionsAsync();
        console.log('✅ Permisos de ubicación concedidos');
      } catch (error) {
        console.log('⚠️ Error solicitando permisos de ubicación:', error);
        // Continuar con la app aunque fallen los permisos
      } finally {
        setLoading(false);
      }
    };

    initializeApp();
  }, []);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-900">
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <DevicesProvider>
        <View className="flex-1 bg-brand-primary">
          <StatusBar style="dark" backgroundColor="#060b34" />
          <InitializationWrapper>
            <Stack screenOptions={{ headerShown: false }} />
          </InitializationWrapper>
        </View>
      </DevicesProvider>
    </SafeAreaProvider>
  );
}
