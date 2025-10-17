import { View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const HASH_KEY = 'user_api_hash';

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    const checkAuthAndRedirect = async () => {
      try {
        console.log('🔐 Verificando sesión...');

        const hash = await AsyncStorage.getItem(HASH_KEY);
        const isAuthenticated = !!hash;

        if (isAuthenticated) {
          console.log('✅ Usuario autenticado - Redirigiendo a mapa');
          router.replace('/mapa');
        } else {
          console.log('❌ Usuario no autenticado - Redirigiendo a login');
          router.replace('/auth/login');
        }
      } catch (error) {
        console.error('🚨 Error verificando autenticación:', error);
        // En caso de error, ir al login por seguridad
        router.replace('/auth/login');
      }
    };

    checkAuthAndRedirect();
  }, [router]);

  // Pantalla de carga mientras se verifica la sesión
  return (
    <View className="flex-1 items-center justify-center bg-brand-primary">
      <ActivityIndicator size="large" color="#ffffff" />
    </View>
  );
}
