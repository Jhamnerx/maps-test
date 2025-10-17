import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

const { height: screenHeight } = Dimensions.get('window');

interface AddDeviceSlidePanelProps {
  visible: boolean;
  onClose: () => void;
  groups: { id: number; title: string }[];
}

export default function AddDeviceSlidePanel({
  visible,
  onClose,
  groups,
}: AddDeviceSlidePanelProps) {
  const { t } = useTranslation();
  const [deviceName, setDeviceName] = useState('');
  const [deviceIMEI, setDeviceIMEI] = useState('');
  const [devicePlate, setDevicePlate] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('Sin grupo');
  const [showGroupSelector, setShowGroupSelector] = useState(false);

  const translateY = React.useMemo(() => new Animated.Value(screenHeight * 0.9), []);

  React.useEffect(() => {
    if (visible) {
      Animated.spring(translateY, {
        toValue: 0, // Posición final: completamente visible
        useNativeDriver: true,
        tension: 120,
        friction: 9,
      }).start();
    } else {
      Animated.spring(translateY, {
        toValue: screenHeight * 0.9, // Se desliza hacia abajo (altura del panel)
        useNativeDriver: true,
        tension: 120,
        friction: 9,
      }).start();
    }
  }, [visible, translateY]);

  const handleSubmit = () => {
    if (!deviceName.trim() || !deviceIMEI.trim()) {
      Alert.alert(t('common.errors.validation'), 'Nombre e IMEI son campos obligatorios');
      return;
    }

    Alert.alert(t('fleet.newDevice'), `Dispositivo "${deviceName}" añadido correctamente`, [
      {
        text: t('common.actions.ok'),
        onPress: () => {
          setDeviceName('');
          setDeviceIMEI('');
          setDevicePlate('');
          setSelectedGroup('Sin grupo');
          onClose();
        },
      },
    ]);
  };

  const handleCancel = () => {
    setDeviceName('');
    setDeviceIMEI('');
    setDevicePlate('');
    setSelectedGroup('Sin grupo');
    onClose();
  };

  const groupOptions = [{ id: 0, title: 'Sin grupo' }, ...groups.filter((group) => group.id !== 0)];

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={handleCancel}>
      <View className="flex-1 bg-black/50">
        {/* Área de fondo que cierra el modal */}
        <TouchableOpacity className="flex-1" activeOpacity={1} onPress={handleCancel} />

        {/* Contenedor del panel deslizante */}
        <Animated.View
          style={{
            transform: [{ translateY }],
            height: screenHeight * 0.9, // Altura fija para el panel
          }}
          className="absolute bottom-0 left-0 right-0 rounded-t-3xl bg-white shadow-2xl">
          {/* Drag Handle */}
          <View className="items-center py-4">
            <View className="h-1.5 w-12 rounded-full bg-slate-400" />
          </View>

          {/* Header */}
          <View className="border-b border-slate-100 px-6 pb-5">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <View className="mb-2 flex-row items-center">
                  <View
                    className="mr-4 rounded-2xl p-3 shadow-lg"
                    style={{ backgroundColor: '#060b34' }}>
                    <Ionicons name="add" size={24} color="white" />
                  </View>
                  <Text className="text-2xl font-bold" style={{ color: '#060b34' }}>
                    Nuevo Dispositivo
                  </Text>
                </View>
                <Text className="ml-16 text-base text-slate-600">Configura un dispositivo GPS</Text>
              </View>
              <TouchableOpacity
                onPress={handleCancel}
                className="h-12 w-12 items-center justify-center rounded-full"
                style={{ backgroundColor: '#f1f5f9' }}>
                <Ionicons name="close" size={22} color="#060b34" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Formulario */}
          <ScrollView className="flex-1 px-6 py-6" showsVerticalScrollIndicator={false}>
            {/* Nombre */}
            <View className="mb-6">
              <Text className="mb-3 text-lg font-semibold" style={{ color: '#060b34' }}>
                Nombre del Dispositivo *
              </Text>
              <View
                className="rounded-xl border-2 bg-white shadow-sm"
                style={{ borderColor: '#e2e8f0' }}>
                <TextInput
                  className="px-5 py-4 text-lg"
                  style={{ color: '#060b34' }}
                  placeholder="Ej: Vehículo Principal"
                  placeholderTextColor="#94a3b8"
                  value={deviceName}
                  onChangeText={setDeviceName}
                  autoCapitalize="words"
                />
              </View>
            </View>

            {/* IMEI */}
            <View className="mb-6">
              <Text className="mb-3 text-lg font-semibold" style={{ color: '#060b34' }}>
                IMEI *
              </Text>
              <View
                className="rounded-xl border-2 bg-white shadow-sm"
                style={{ borderColor: '#e2e8f0' }}>
                <TextInput
                  className="px-5 py-4 text-lg"
                  style={{ color: '#060b34' }}
                  placeholder="Código IMEI de 15 dígitos"
                  placeholderTextColor="#94a3b8"
                  value={deviceIMEI}
                  onChangeText={setDeviceIMEI}
                  keyboardType="numeric"
                  maxLength={15}
                />
              </View>
            </View>

            {/* Placa */}
            <View className="mb-6">
              <Text className="mb-3 text-lg font-semibold" style={{ color: '#060b34' }}>
                Placa del Vehículo
              </Text>
              <View
                className="rounded-xl border-2 bg-white shadow-sm"
                style={{ borderColor: '#e2e8f0' }}>
                <TextInput
                  className="px-5 py-4 text-lg"
                  style={{ color: '#060b34' }}
                  placeholder="Opcional: ABC-123"
                  placeholderTextColor="#94a3b8"
                  value={devicePlate}
                  onChangeText={setDevicePlate}
                  autoCapitalize="characters"
                />
              </View>
            </View>

            {/* Grupo */}
            <View className="mb-8">
              <Text className="mb-3 text-lg font-semibold" style={{ color: '#060b34' }}>
                Grupo
              </Text>
              <TouchableOpacity
                onPress={() => setShowGroupSelector(!showGroupSelector)}
                className="flex-row items-center justify-between rounded-xl border-2 bg-white px-5 py-4 shadow-sm"
                style={{ borderColor: '#e2e8f0' }}>
                <Text className="text-lg" style={{ color: '#060b34' }}>
                  {selectedGroup}
                </Text>
                <Ionicons
                  name={showGroupSelector ? 'chevron-up' : 'chevron-down'}
                  size={24}
                  color="#060b34"
                />
              </TouchableOpacity>

              {showGroupSelector && (
                <View
                  className="mt-3 rounded-xl border bg-white shadow-xl"
                  style={{ borderColor: '#e2e8f0' }}>
                  {groupOptions.map((group, index) => (
                    <TouchableOpacity
                      key={group.id}
                      onPress={() => {
                        setSelectedGroup(group.title);
                        setShowGroupSelector(false);
                      }}
                      className={`flex-row items-center px-5 py-4 ${
                        selectedGroup === group.title ? 'bg-blue-50' : ''
                      } ${index === 0 ? 'rounded-t-xl' : ''} ${
                        index === groupOptions.length - 1
                          ? 'rounded-b-xl'
                          : 'border-b border-slate-100'
                      }`}>
                      <View
                        className="mr-4 h-10 w-10 items-center justify-center rounded-full shadow-sm"
                        style={{
                          backgroundColor: selectedGroup === group.title ? '#060b34' : '#f1f5f9',
                        }}>
                        <Ionicons
                          name="car"
                          size={20}
                          color={selectedGroup === group.title ? 'white' : '#060b34'}
                        />
                      </View>
                      <Text
                        className={`flex-1 text-lg font-medium ${
                          selectedGroup === group.title ? 'text-blue-700' : ''
                        }`}
                        style={{ color: selectedGroup === group.title ? '#1d4ed8' : '#060b34' }}>
                        {group.title}
                      </Text>
                      {selectedGroup === group.title && (
                        <Ionicons name="checkmark-circle" size={24} color="#060b34" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          </ScrollView>

          {/* Botones */}
          <View className="border-t border-slate-100 px-6 py-6">
            <View className="flex-row gap-4">
              <TouchableOpacity
                onPress={handleCancel}
                className="flex-1 items-center rounded-xl border-2 bg-white py-5 shadow-sm"
                style={{ borderColor: '#e2e8f0' }}>
                <Text className="text-lg font-semibold" style={{ color: '#64748b' }}>
                  Cancelar
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSubmit}
                className="flex-1 items-center rounded-xl py-5 shadow-lg"
                style={{ backgroundColor: '#060b34' }}>
                <Text className="text-lg font-semibold text-white">Agregar Dispositivo</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
