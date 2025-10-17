import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { requestPasswordReset, changePassword } from '../../services/authService';
import { showToast } from '../../components/ToastMessage';
import { useTranslation } from 'react-i18next';
import config from '../../config';
import { brandColors } from '../../themes/colors';

type Step = 'email' | 'code' | 'success';

export default function ForgotScreen() {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [codeError, setCodeError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const router = useRouter();
  const { t } = useTranslation();

  const handleEmailSubmit = async () => {
    if (!email) {
      showToast({ message: t('auth.enterEmail'), type: 'warning' });
      return;
    }

    // Validar formato de email básico
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showToast({ message: t('auth.invalidEmail'), type: 'warning' });
      return;
    }

    setLoading(true);
    try {
      console.log('📧 Enviando solicitud de recuperación para:', email);
      await requestPasswordReset(email);

      // Limpiar errores y cambiar al paso de código
      setCodeError('');
      setPasswordError('');
      setStep('code');
    } catch (error: any) {
      console.error('❌ Error en solicitud de recuperación:', error);

      if (error.response?.status === 401) {
        showToast({
          message: error.response.data?.message || 'Correo no encontrado',
          type: 'error',
        });
      } else {
        showToast({
          message: 'Error al enviar código. Inténtalo de nuevo.',
          type: 'error',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async () => {
    // Limpiar errores previos
    setCodeError('');
    setPasswordError('');
    setErrors({});

    if (!code) {
      setCodeError('Ingresa el código de verificación');
      return;
    }

    if (!password) {
      setPasswordError('Ingresa la nueva contraseña');
      return;
    }

    if (password !== confirmPassword) {
      setPasswordError('Las contraseñas no coinciden');
      return;
    }

    setLoading(true);
    try {
      await changePassword({ email, code, password });
      showToast({
        message: 'Contraseña cambiada exitosamente',
        type: 'success',
      });
      setStep('success');
    } catch (error: any) {
      //console.error('❌ Error al cambiar contraseña:', error);

      // Manejar errores específicos por campo del servidor
      if (error.response?.data?.errors) {
        const serverErrors = error.response.data.errors;
        setErrors(serverErrors);
      } else if (error.response?.status === 401) {
        setCodeError('Código inválido o expirado');
      } else if (error.response?.status === 400) {
        setCodeError('Datos inválidos. Verifica el código y la contraseña.');
      } else {
        setCodeError('Error al cambiar contraseña. Inténtalo de nuevo.');
      }
    } finally {
      setLoading(false);
    }
  };

  const goToLogin = () => {
    router.replace('/auth/login');
  };

  const goBack = () => {
    // Limpiar errores al navegar hacia atrás
    setCodeError('');
    setPasswordError('');
    setErrors({});

    if (step === 'code') {
      setStep('email');
    } else {
      router.back();
    }
  };

  const renderEmailStep = () => (
    <>
      <Text className="mb-2 text-3xl font-bold text-brand-primary">Recuperar Contraseña</Text>
      <Text className="mb-6 text-base text-brand-gray">
        Ingresa tu correo electrónico para recibir un código de verificación
      </Text>

      {/* Campo de email */}
      <View className="mb-6">
        <Text className="mb-2 text-sm font-medium text-brand-primary">{t('auth.emailLabel')}</Text>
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

      {/* Botón de enviar */}
      <TouchableOpacity
        className="mb-4 rounded-xl bg-brand-primary py-4 shadow-lg"
        onPress={handleEmailSubmit}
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
          <Text className="text-center text-lg font-bold text-white">Enviar Código</Text>
        )}
      </TouchableOpacity>
    </>
  );

  const renderCodeStep = () => (
    <>
      <Text className="mb-2 text-3xl font-bold text-brand-primary">Verificar Código</Text>

      {/* Mensaje de confirmación de envío */}
      <View className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3">
        <View className="flex-row items-center">
          <Ionicons name="checkmark-circle" size={18} color="#10B981" />
          <Text className="ml-2 text-sm text-green-700">Código enviado a {email}</Text>
        </View>
      </View>

      <Text className="mb-6 text-base text-brand-gray">
        Ingresa el código de verificación que recibiste en tu correo
      </Text>

      {/* Campo de código */}
      <View className="mb-5">
        <Text className="mb-2 text-sm font-medium text-brand-primary">Código de Verificación</Text>
        <View className="relative">
          <TextInput
            placeholder="Ingresa el código"
            placeholderTextColor="#9CA3AF"
            keyboardType="number-pad"
            className="rounded-xl border border-gray-300 bg-gray-50 px-4 py-4 pl-12 text-base text-brand-primary focus:border-2 focus:border-brand-primary"
            value={code}
            onChangeText={(text) => {
              setCode(text);
              if (codeError) setCodeError('');
              if (errors.code) {
                const newErrors = { ...errors };
                delete newErrors.code;
                setErrors(newErrors);
              }
            }}
            editable={!loading}
          />
          <Ionicons
            name="key-outline"
            size={20}
            color={brandColors.primary[500]}
            style={{ position: 'absolute', left: 12, top: 16 }}
          />
        </View>

        {/* Error del código - Local y del servidor */}
        {codeError ? (
          <View className="mt-2">
            <Text className="text-sm text-red-600">{codeError}</Text>
          </View>
        ) : null}

        {errors.code && (
          <View className="mt-2">
            <Text className="text-sm text-red-600">{errors.code[0]}</Text>
          </View>
        )}
      </View>

      {/* Campo de nueva contraseña */}
      <View className="mb-5">
        <Text className="mb-2 text-sm font-medium text-brand-primary">Nueva Contraseña</Text>
        <View className="relative">
          <TextInput
            placeholder="Ingresa tu nueva contraseña"
            placeholderTextColor="#9CA3AF"
            secureTextEntry={!passwordVisible}
            className="rounded-xl border border-gray-300 bg-gray-50 px-4 py-4 pl-12 pr-12 text-base text-brand-primary focus:border-2 focus:border-brand-primary"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (passwordError) setPasswordError('');
              if (errors.password) {
                const newErrors = { ...errors };
                delete newErrors.password;
                setErrors(newErrors);
              }
            }}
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

      {/* Campo de confirmar contraseña */}
      <View className="mb-6">
        <Text className="mb-2 text-sm font-medium text-brand-primary">Confirmar Contraseña</Text>
        <View className="relative">
          <TextInput
            placeholder="Confirma tu nueva contraseña"
            placeholderTextColor="#9CA3AF"
            secureTextEntry={!confirmPasswordVisible}
            className="rounded-xl border border-gray-300 bg-gray-50 px-4 py-4 pl-12 pr-12 text-base text-brand-primary focus:border-2 focus:border-brand-primary"
            value={confirmPassword}
            onChangeText={(text) => {
              setConfirmPassword(text);
              if (passwordError) setPasswordError('');
              if (errors.password) {
                const newErrors = { ...errors };
                delete newErrors.password;
                setErrors(newErrors);
              }
            }}
            editable={!loading}
          />
          <Ionicons
            name="lock-closed-outline"
            size={20}
            color={brandColors.primary[500]}
            style={{ position: 'absolute', left: 12, top: 16 }}
          />
          <TouchableOpacity
            onPress={() => setConfirmPasswordVisible(!confirmPasswordVisible)}
            style={{ position: 'absolute', right: 12, top: 16 }}
            disabled={loading}>
            <Ionicons
              name={confirmPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={brandColors.primary[500]}
            />
          </TouchableOpacity>
        </View>

        {/* Error de contraseña - Local y del servidor */}
        {passwordError ? (
          <View className="mt-2">
            <Text className="text-sm text-red-600">{passwordError}</Text>
          </View>
        ) : null}

        {errors.password && (
          <View className="mt-2">
            <Text className="text-sm text-red-600">{errors.password[0]}</Text>
          </View>
        )}
      </View>

      {/* Botón de cambiar contraseña */}
      <TouchableOpacity
        className="mb-4 rounded-xl bg-brand-primary py-4 shadow-lg"
        onPress={handlePasswordChange}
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
          <Text className="text-center text-lg font-bold text-white">Cambiar Contraseña</Text>
        )}
      </TouchableOpacity>
    </>
  );

  const renderSuccessStep = () => (
    <>
      <View className="mb-6 items-center">
        <View className="mb-4 h-20 w-20 items-center justify-center rounded-full bg-green-100">
          <Ionicons name="checkmark-circle" size={48} color="#10B981" />
        </View>
        <Text className="mb-2 text-3xl font-bold text-brand-primary">¡Contraseña Cambiada!</Text>
        <Text className="text-center text-base text-brand-gray">
          Tu contraseña ha sido cambiada exitosamente. Ahora puedes iniciar sesión con tu nueva
          contraseña.
        </Text>
      </View>

      {/* Botón para ir al login */}
      <TouchableOpacity
        className="mb-4 rounded-xl bg-brand-primary py-4 shadow-lg"
        onPress={goToLogin}
        style={{
          shadowColor: brandColors.primary[500],
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8,
        }}>
        <Text className="text-center text-lg font-bold text-white">Ir al Login</Text>
      </TouchableOpacity>
    </>
  );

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
          className="flex-1"
          style={{ paddingTop: 20 }}>
          {/* Botón de volver */}
          <View className="absolute left-4 top-12 z-20">
            <TouchableOpacity
              onPress={goBack}
              className="h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm"
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 3,
              }}>
              <Ionicons name="arrow-back" size={20} color="white" />
            </TouchableOpacity>
          </View>

          {/* Contenedor principal */}
          <View className="flex-1">
            {/* Parte superior con logo - Más pequeña */}
            <View className="flex-1 items-center justify-center px-8">
              <Image source={config.images.logoLogin} className="h-24 w-48" resizeMode="contain" />
            </View>

            {/* Panel inferior blanco - Cubre todo el resto */}
            <View className="flex-[2]">
              <View className="flex-1 rounded-t-[30px] bg-white shadow-2xl">
                <ScrollView
                  className="flex-1 px-6 py-8"
                  contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
                  {step === 'email' && renderEmailStep()}
                  {step === 'code' && renderCodeStep()}
                  {step === 'success' && renderSuccessStep()}

                  {/* Link para volver al login (solo en pasos email y code) */}
                  {step !== 'success' && (
                    <TouchableOpacity onPress={goToLogin} disabled={loading} className="mt-4">
                      <Text className="text-center text-sm text-brand-primary">
                        ¿Recordaste tu contraseña? Inicia sesión
                      </Text>
                    </TouchableOpacity>
                  )}
                </ScrollView>
              </View>
            </View>
          </View>
        </LinearGradient>
      </SafeAreaView>
    </>
  );
}
