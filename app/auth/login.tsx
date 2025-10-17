// app/auth/login.tsx
import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  ScrollView,
  Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { login } from '../../services/authService';
import { showToast } from '../../components/ToastMessage';
import { LanguageSelectorModal, Language } from '../../components/modal/LanguageSelector';
import i18n from '../../utils/i18n';
import { useTranslation } from 'react-i18next';
import config from '../../config';
import { brandColors } from '../../themes/colors';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [langModal, setLangModal] = useState(false);
  const [lang, setLang] = useState<Language>(i18n.language === 'en' ? 'en' : 'es');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const router = useRouter();
  const { t } = useTranslation();

  const handleLogin = async () => {
    console.log('🚀 INICIANDO HANDLE LOGIN');

    if (!email || !password) {
      console.log('⚠️ Credenciales faltantes');
      showToast({ message: t('auth.enterCredentials'), type: 'warning' });
      return;
    }

    // Validar formato de email básico
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log('⚠️ Email inválido:', email);
      showToast({ message: t('auth.invalidEmail'), type: 'warning' });
      return;
    }

    console.log('🔐 Credenciales válidas, iniciando login...', {
      email: email.substring(0, 3) + '***',
      passwordLength: password.length,
      timestamp: new Date().toISOString(),
    });

    setLoading(true);
    try {
      console.log('🔐 Llamando a función login...');
      const loginResult = await login(email, password);
      console.log('✅ Login exitoso, resultado:', {
        hasHash: !!loginResult.user_api_hash,
        hasPermissions: !!loginResult.permissions,
        status: loginResult.status,
      });

      console.log('🎉 Mostrando toast de éxito y redirigiendo...');
      showToast({ message: t('auth.loginSuccess'), type: 'success' });

      console.log('🔀 Ejecutando router.replace...');
      router.replace('/mapa');
      console.log('✅ Redirección completada');
    } catch (err: any) {
      console.error('❌ ERROR EN HANDLE LOGIN:', {
        error: err,
        message: err?.message,
        code: err?.code,
        response: err?.response,
        stack: err?.stack,
      });

      // Manejo específico de diferentes tipos de errores
      let errorMessage = t('auth.incorrectCredentials');

      if (err?.message) {
        errorMessage = err.message;
      } else if (err?.code === 'NETWORK_ERROR') {
        errorMessage = t('auth.networkError');
      } else if (err?.code === 'TIMEOUT_ERROR') {
        errorMessage = t('auth.timeoutError');
      } else if (err?.response?.status === 401) {
        errorMessage = t('auth.incorrectCredentials');
      } else if (err?.response?.status >= 500) {
        errorMessage = t('auth.serverError');
      } else if (!err?.response) {
        errorMessage = t('auth.connectionError');
      }

      console.log('💬 Mostrando error al usuario:', errorMessage);
      showToast({ message: errorMessage, type: 'error' });
    } finally {
      console.log('🏁 Finalizando login, setLoading(false)');
      setLoading(false);
    }
  };

  const goToForgot = () => {
    router.push('/auth/forgot');
  };

  const openFacebook = () => {
    if (config.socialLogin.facebook) {
      Linking.openURL(config.socialLogin.facebook);
    }
  };

  const openWhatsApp = () => {
    if (config.socialLogin.whatsapp) {
      Linking.openURL(`https://wa.me/${config.socialLogin.whatsapp}`);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView className="flex-1">
        <LinearGradient
          colors={[
            brandColors.primary[500],
            brandColors.secondary[500],
            brandColors.loginGradient[500],
          ]}
          className="flex-1">
          {/* Selector de idioma en la esquina superior derecha */}
          <View className="absolute right-4 top-12 z-20">
            <TouchableOpacity
              onPress={() => setLangModal(true)}
              className="h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm"
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 3,
              }}>
              <Ionicons name="earth-outline" size={20} color="white" />
            </TouchableOpacity>
          </View>

          {/* Contenedor principal */}
          <View className="flex-1">
            {/* Parte superior con logo - Ocupa 1/3 del espacio */}
            <View className="flex-1 items-center justify-center px-8">
              <Image source={config.images.logoLogin} className="h-24 w-48" resizeMode="contain" />
            </View>

            {/* Panel inferior blanco - Ocupa 2/3 del espacio pero se ajusta al contenido */}
            <View className="flex-[2] justify-end">
              <View className="rounded-t-[30px] bg-white shadow-2xl">
                {/* Versión en la esquina superior derecha */}
                <View className="absolute right-5 top-3 z-10">
                  <View className="rounded-xl border border-brand-primary/30 bg-brand-primary/10 px-3 py-1">
                    <Text className="text-xs font-bold text-brand-primary">
                      v. {config.version}
                    </Text>
                  </View>
                </View>

                <ScrollView className="px-6 pb-6 pt-8">
                  {/* Título de bienvenida */}
                  <View className="mb-6">
                    <Text className="mb-2 text-3xl font-bold text-brand-primary">
                      {t('auth.welcome')}
                    </Text>
                    <Text className="text-base text-brand-gray">{t('auth.signInToContinue')}</Text>
                  </View>

                  {/* Campo de email */}
                  <View className="mb-5">
                    <Text className="mb-2 text-sm font-medium text-brand-primary">
                      {t('auth.emailLabel')}
                    </Text>
                    <View className="relative">
                      <TextInput
                        placeholder={t('auth.email')}
                        placeholderTextColor="#9CA3AF"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        className="rounded-xl border border-gray-300 bg-gray-50 px-4 py-4 pl-12 text-base text-brand-primary focus:border-2 focus:border-brand-primary"
                        value={email}
                        onChangeText={setEmail}
                        editable={!loading}
                      />
                      <Ionicons
                        name="mail-outline"
                        size={20}
                        color={brandColors.primary[500]}
                        style={{ position: 'absolute', left: 12, top: 16 }}
                      />
                    </View>
                  </View>

                  {/* Campo de contraseña */}
                  <View className="mb-6">
                    <Text className="mb-2 text-sm font-medium text-brand-primary">
                      {t('auth.passwordLabel')}
                    </Text>
                    <View className="relative">
                      <TextInput
                        placeholder={t('auth.password')}
                        placeholderTextColor="#9CA3AF"
                        secureTextEntry={!passwordVisible}
                        className="rounded-xl border border-gray-300 bg-gray-50 px-4 py-4 pl-12 pr-12 text-base text-brand-primary focus:border-2 focus:border-brand-primary"
                        value={password}
                        onChangeText={setPassword}
                        editable={!loading}
                      />
                      <Ionicons
                        name="lock-closed-outline"
                        size={20}
                        color={brandColors.primary[500]}
                        style={{ position: 'absolute', left: 12, top: 16 }}
                      />
                      <TouchableOpacity
                        onPress={() => setPasswordVisible(!passwordVisible)}
                        style={{ position: 'absolute', right: 12, top: 16 }}
                        disabled={loading}>
                        <Ionicons
                          name={passwordVisible ? 'eye-off-outline' : 'eye-outline'}
                          size={20}
                          color={brandColors.primary[500]}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* ¿Olvidaste tu contraseña? */}
                  <TouchableOpacity
                    onPress={goToForgot}
                    disabled={loading}
                    className="mb-6 self-end">
                    <Text className="text-sm font-medium text-brand-primary">
                      {t('auth.forgotPassword')}
                    </Text>
                  </TouchableOpacity>

                  {/* Botón de iniciar sesión */}
                  <TouchableOpacity
                    className="mb-8 rounded-xl bg-brand-primary py-4 shadow-lg"
                    onPress={handleLogin}
                    disabled={loading}
                    style={{
                      shadowColor: brandColors.primary[500],
                      shadowOffset: { width: 0, height: 4 },
                      shadowOpacity: 0.3,
                      shadowRadius: 8,
                      elevation: 8,
                    }}>
                    {loading ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <Text className="text-center text-lg font-bold text-white">
                        {t('auth.signIn')}
                      </Text>
                    )}
                  </TouchableOpacity>

                  {/* Divider */}
                  <View className="mb-6 flex-row items-center">
                    <View className="h-px flex-1 bg-gray-300" />
                    <Text className="px-4 text-sm text-brand-gray">{t('auth.contactUsAt')}</Text>
                    <View className="h-px flex-1 bg-gray-300" />
                  </View>

                  {/* Redes sociales */}
                  {config.socialLogin.active && (
                    <View className="flex-row justify-center gap-6">
                      {/* Facebook */}
                      <TouchableOpacity
                        onPress={openFacebook}
                        disabled={loading}
                        className="items-center justify-center rounded-2xl bg-white shadow-md"
                        style={{
                          width: 60,
                          height: 60,
                          shadowColor: '#000',
                          shadowOffset: { width: 0, height: 2 },
                          shadowOpacity: 0.08,
                          shadowRadius: 8,
                          elevation: 4,
                        }}>
                        <Ionicons name="logo-facebook" size={24} color="#1877F2" />
                      </TouchableOpacity>

                      {/* WhatsApp */}
                      <TouchableOpacity
                        onPress={openWhatsApp}
                        disabled={loading}
                        className="items-center justify-center rounded-2xl bg-white shadow-md"
                        style={{
                          width: 60,
                          height: 60,
                          shadowColor: '#000',
                          shadowOffset: { width: 0, height: 2 },
                          shadowOpacity: 0.08,
                          shadowRadius: 8,
                          elevation: 4,
                        }}>
                        <Ionicons name="logo-whatsapp" size={24} color="#25D366" />
                      </TouchableOpacity>
                    </View>
                  )}
                </ScrollView>
              </View>
            </View>
          </View>
        </LinearGradient>
      </SafeAreaView>

      <LanguageSelectorModal
        visible={langModal}
        onClose={() => setLangModal(false)}
        lang={lang}
        onSelect={async (code) => {
          setLang(code);
          setLangModal(false);
          await i18n.changeLanguage(code);
        }}
      />
    </>
  );
}
