import React, { useState } from 'react';
import { View, Text, Modal, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

interface AddDeviceModalProps {
  visible: boolean;
  onClose: () => void;
  groups: { id: number; title: string }[];
}

export default function AddDeviceModal({ visible, onClose, groups }: AddDeviceModalProps) {
  const { t } = useTranslation();
  const [deviceName, setDeviceName] = useState('');
  const [deviceIMEI, setDeviceIMEI] = useState('');
  const [devicePlate, setDevicePlate] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('Sin grupo');
  const [showGroupSelector, setShowGroupSelector] = useState(false);

  const handleSubmit = () => {
    if (!deviceName.trim() || !deviceIMEI.trim()) {
      Alert.alert(t('common.errors.validation'), 'Nombre e IMEI son campos obligatorios');
      return;
    }

    // Aquí iría la lógica para añadir el dispositivo
    Alert.alert(t('fleet.newDevice'), `Dispositivo "${deviceName}" añadido correctamente`, [
      {
        text: t('common.actions.ok'),
        onPress: () => {
          // Limpiar formulario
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
    // Limpiar formulario al cancelar
    setDeviceName('');
    setDeviceIMEI('');
    setDevicePlate('');
    setSelectedGroup('Sin grupo');
    onClose();
  };

  const groupOptions = [{ id: 0, title: 'Sin grupo' }, ...groups.filter((group) => group.id !== 0)];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}>
      <View className="flex-1 bg-gradient-to-b from-slate-50 to-white">
        {/* Header */}
        <View className="border-b border-slate-200 bg-white px-4 py-4 shadow-sm">
          <View className="flex-row items-center justify-between">
            <View className="flex-1 flex-row items-center">
              <View className="mr-3 rounded-full bg-green-100 p-2">
                <Ionicons name="add-circle" size={20} color="#059669" />
              </View>
              <View className="flex-1">
                <Text className="text-lg font-bold text-slate-800">Añadir Dispositivo</Text>
                <Text className="text-sm text-slate-600">Configura un nuevo dispositivo GPS</Text>
              </View>
            </View>
            <TouchableOpacity onPress={handleCancel} className="rounded-full bg-slate-100 p-2">
              <Ionicons name="close" size={20} color="#64748b" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Formulario mejorado */}
        <ScrollView className="flex-1 p-6">
          {/* Nombre del dispositivo */}
          <View className="mb-5">
            <Text className="mb-3 text-base font-semibold text-slate-700">Nombre</Text>
            <TextInput
              className="rounded-xl border-2 border-slate-200 bg-white px-4 py-4 text-base text-slate-800 shadow-sm"
              placeholder="Nombre del dispositivo"
              placeholderTextColor="#94a3b8"
              value={deviceName}
              onChangeText={setDeviceName}
              autoCapitalize="words"
            />
          </View>

          {/* IMEI */}
          <View className="mb-5">
            <Text className="mb-3 text-base font-semibold text-slate-700">IMEI</Text>
            <TextInput
              className="rounded-xl border-2 border-slate-200 bg-white px-4 py-4 text-base text-slate-800 shadow-sm"
              placeholder="IMEI del dispositivo"
              placeholderTextColor="#94a3b8"
              value={deviceIMEI}
              onChangeText={setDeviceIMEI}
              keyboardType="numeric"
              maxLength={15}
            />
          </View>

          {/* Placa */}
          <View className="mb-5">
            <Text className="mb-3 text-base font-semibold text-slate-700">Placa</Text>
            <TextInput
              className="rounded-xl border-2 border-slate-200 bg-white px-4 py-4 text-base text-slate-800 shadow-sm"
              placeholder="Placa del vehículo (opcional)"
              placeholderTextColor="#94a3b8"
              value={devicePlate}
              onChangeText={setDevicePlate}
              autoCapitalize="characters"
            />
          </View>

          {/* Selector de grupo mejorado */}
          <View className="mb-6">
            <Text className="mb-3 text-base font-semibold text-slate-700">Grupo</Text>
            <TouchableOpacity
              onPress={() => setShowGroupSelector(!showGroupSelector)}
              className="flex-row items-center justify-between rounded-xl border-2 border-slate-200 bg-white px-4 py-4 shadow-sm">
              <Text className="text-base text-slate-800">{selectedGroup}</Text>
              <Ionicons
                name={showGroupSelector ? 'chevron-up' : 'chevron-down'}
                size={22}
                color="#64748b"
              />
            </TouchableOpacity>

            {/* Lista de grupos */}
            {showGroupSelector && (
              <View className="mt-2 rounded-lg border border-slate-200 bg-white shadow-sm">
                {groupOptions.map((group) => (
                  <TouchableOpacity
                    key={group.id}
                    onPress={() => {
                      setSelectedGroup(group.title);
                      setShowGroupSelector(false);
                    }}
                    className={`flex-row items-center px-4 py-3 ${
                      selectedGroup === group.title ? 'bg-blue-50' : ''
                    }`}>
                    <View className="mr-3 h-8 w-8 items-center justify-center rounded-full bg-slate-100">
                      <Ionicons name="car" size={16} color="#64748b" />
                    </View>
                    <Text
                      className={`flex-1 ${
                        selectedGroup === group.title
                          ? 'font-semibold text-blue-700'
                          : 'text-slate-700'
                      }`}>
                      {group.title}
                    </Text>
                    {selectedGroup === group.title && (
                      <Ionicons name="checkmark-circle" size={20} color="#2563eb" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Información adicional */}
          <View className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4">
            <View className="mb-2 flex-row items-center">
              <Ionicons name="information-circle" size={20} color="#2563eb" />
              <Text className="ml-2 font-semibold text-blue-700">Importante</Text>
            </View>
            <Text className="text-sm text-blue-600">
              • El IMEI debe ser válido y único en el sistema
            </Text>
            <Text className="text-sm text-blue-600">
              • Asegúrate de que el dispositivo esté configurado correctamente
            </Text>
            <Text className="text-sm text-blue-600">
              • La placa es opcional pero recomendada para identificación
            </Text>
          </View>
        </ScrollView>

        {/* Botones de acción mejorados */}
        <View className="border-t border-slate-200 bg-white p-6">
          <View className="flex-row gap-4">
            <TouchableOpacity
              onPress={handleCancel}
              className="flex-1 items-center rounded-xl border-2 border-slate-300 bg-white py-4 shadow-sm"
              style={{ elevation: 2 }}>
              <Text className="text-base font-semibold text-slate-700">Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSubmit}
              className="flex-1 items-center rounded-xl bg-green-600 py-4 shadow-lg"
              style={{ elevation: 4 }}>
              <Text className="text-base font-semibold text-white">Añadir Dispositivo</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
