import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { getDeviceCommands, sendGprsCommand } from '../../services/commandService';
import type { DeviceCommand, DeviceCommandAttribute } from '../../services/commandService';
import { showToast } from '../ToastMessage';

interface DeviceCommandModalProps {
  visible: boolean;
  deviceId: number;
  deviceName: string;
  onClose: () => void;
  onCommandSent?: (success: boolean, message?: string) => void;
}

interface AttributeValue {
  [key: string]: string | number;
}

interface SelectOption {
  id: string | number;
  title: string;
}

const DeviceCommandModal: React.FC<DeviceCommandModalProps> = ({
  visible,
  deviceId,
  deviceName,
  onClose,
  onCommandSent,
}) => {
  const [commands, setCommands] = useState<DeviceCommand[]>([]);
  const [selectedCommandType, setSelectedCommandType] = useState<string>('');
  const [selectedCommand, setSelectedCommand] = useState<DeviceCommand | null>(null);
  const [attributeValues, setAttributeValues] = useState<AttributeValue>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [showCommandPicker, setShowCommandPicker] = useState(false);
  const [showAttributePicker, setShowAttributePicker] = useState<string | null>(null);
  const [commandSentSuccessfully, setCommandSentSuccessfully] = useState(false);
  const [sentCommandTitle, setSentCommandTitle] = useState<string>('');

  const router = useRouter();

  // Cargar comandos cuando se abre el modal
  const loadCommands = useCallback(async () => {
    setIsLoading(true);
    try {
      const deviceCommands = await getDeviceCommands(deviceId);
      setCommands(deviceCommands);
    } catch (error) {
      console.error('Error cargando comandos:', error);
      showToast({
        message: 'No se pudieron cargar los comandos del dispositivo',
        type: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  }, [deviceId]);

  useEffect(() => {
    if (visible && deviceId) {
      loadCommands();
    }
  }, [visible, deviceId, loadCommands]);

  // Resetear estado cuando se abre/cierra el modal
  useEffect(() => {
    if (visible) {
      resetForm();
    }
  }, [visible]);

  const resetForm = () => {
    setSelectedCommandType('');
    setSelectedCommand(null);
    setAttributeValues({});
    setCommandSentSuccessfully(false);
    setSentCommandTitle('');
  };

  const handleCommandChange = (commandType: string) => {
    setSelectedCommandType(commandType);

    if (commandType) {
      const command = commands.find((cmd) => cmd.type === commandType);
      setSelectedCommand(command || null);

      // Inicializar valores de atributos con defaults
      if (command?.attributes) {
        const initialValues: AttributeValue = {};
        command.attributes.forEach((attr) => {
          if (attr.default !== null && attr.default !== undefined) {
            initialValues[attr.name] = attr.default;
          }
        });
        setAttributeValues(initialValues);
      } else {
        setAttributeValues({});
      }
    } else {
      setSelectedCommand(null);
      setAttributeValues({});
    }
    setShowCommandPicker(false);
  };

  const handleAttributeChange = (attributeName: string, value: string | number) => {
    setAttributeValues((prev) => ({
      ...prev,
      [attributeName]: value,
    }));
  };

  const validateForm = (): boolean => {
    if (!selectedCommand) {
      showToast({
        message: 'Debe seleccionar un comando',
        type: 'error',
      });
      return false;
    }

    if (selectedCommand.attributes) {
      for (const attr of selectedCommand.attributes) {
        if (attr.required) {
          const value = attributeValues[attr.name];
          if (!value || (typeof value === 'string' && value.trim() === '')) {
            showToast({
              message: `El campo "${attr.title}" es obligatorio`,
              type: 'error',
            });
            return false;
          }
        }
      }
    }

    return true;
  };

  const handleSendCommand = async () => {
    if (!validateForm()) return;

    setIsSending(true);
    try {
      let message = '';

      // Si el comando tiene atributos, construir el mensaje
      if (selectedCommand?.attributes && selectedCommand.attributes.length > 0) {
        // Para comandos personalizados o con atributos, usar el valor del campo 'data'
        const dataAttribute = selectedCommand.attributes.find((attr) => attr.name === 'data');
        if (dataAttribute) {
          message = String(attributeValues['data'] || '');
        }
      }

      await sendGprsCommand(deviceId, selectedCommand!.type, message);

      // Marcar como enviado exitosamente
      setCommandSentSuccessfully(true);
      setSentCommandTitle(selectedCommand!.title);

      showToast({
        message: 'Comando enviado al backend correctamente',
        type: 'success',
      });
      onCommandSent?.(true, 'Comando enviado correctamente');
    } catch (error) {
      console.error('Error enviando comando:', error);
      showToast({
        message: 'No se pudo enviar el comando',
        type: 'error',
      });
      onCommandSent?.(false, 'Error al enviar el comando');
    } finally {
      setIsSending(false);
    }
  };

  const handleCancel = () => {
    resetForm();
    onClose();
  };

  const handleViewSentCommands = () => {
    router.push(`/flotas/${deviceId}/commands`);
    onClose();
  };

  const handleSendAnother = () => {
    setCommandSentSuccessfully(false);
    setSentCommandTitle('');
    resetForm();
  };

  // Componente de selector personalizado
  const CustomSelector = ({
    value,
    placeholder,
    options,
    onSelect,
    showPicker,
    setShowPicker,
  }: {
    value: string;
    placeholder: string;
    options: SelectOption[];
    onSelect: (value: string) => void;
    showPicker: boolean;
    setShowPicker: (show: boolean) => void;
  }) => (
    <>
      <TouchableOpacity
        onPress={() => setShowPicker(true)}
        className="h-12 flex-row items-center justify-between rounded-lg border border-gray-300 bg-white px-3 shadow-sm">
        <Text className={`flex-1 text-sm ${value ? 'text-gray-800' : 'text-gray-500'}`}>
          {value ? options.find((opt) => opt.id === value)?.title || placeholder : placeholder}
        </Text>
        <Ionicons name="chevron-down" size={20} color="#666" />
      </TouchableOpacity>

      <Modal
        visible={showPicker}
        animationType="slide"
        transparent
        onRequestClose={() => setShowPicker(false)}>
        <View className="flex-1 justify-end bg-black/50">
          <View className="rounded-t-xl bg-white">
            {/* Header */}
            <View className="border-b border-gray-200 px-4 py-3">
              <View className="flex-row items-center justify-between">
                <Text className="text-lg font-medium text-gray-800">Seleccionar opción</Text>
                <TouchableOpacity onPress={() => setShowPicker(false)} className="p-1">
                  <Ionicons name="close" size={24} color="#6b7280" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Options */}
            <View className="px-4 py-2">
              <ScrollView className="max-h-60">
                {options.map((option) => (
                  <TouchableOpacity
                    key={option.id}
                    onPress={() => {
                      onSelect(String(option.id));
                      setShowPicker(false);
                    }}
                    className="flex-row items-center justify-between py-4">
                    <Text className="text-base font-medium text-gray-800">{option.title}</Text>
                    {value === option.id && (
                      <Ionicons name="checkmark-circle" size={24} color="#10b981" />
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Cancel button */}
            <View className="border-t border-gray-200 px-4 py-3">
              <TouchableOpacity
                onPress={() => setShowPicker(false)}
                className="rounded-lg bg-gray-100 py-3">
                <Text className="text-center text-base font-medium text-gray-700">Cancelar</Text>
              </TouchableOpacity>
            </View>

            {/* Safe area spacing */}
            <View className="h-6" />
          </View>
        </View>
      </Modal>
    </>
  );

  const renderAttributeInput = (attribute: DeviceCommandAttribute) => {
    const value = attributeValues[attribute.name] || '';

    switch (attribute.type) {
      case 'text':
        return (
          <View key={attribute.name} className="mb-4">
            <Text className="mb-2 text-sm font-medium text-gray-700">
              {attribute.title}
              {attribute.required && <Text className="text-red-500"> *</Text>}
            </Text>
            <TextInput
              value={String(value)}
              onChangeText={(text) => handleAttributeChange(attribute.name, text)}
              placeholder={
                attribute.description?.replace(/<[^>]*>/g, '') ||
                `Ingrese ${attribute.title.toLowerCase()}`
              }
              multiline={true}
              numberOfLines={2}
              className="min-h-16 rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-800 shadow-sm"
              textAlignVertical="top"
            />
            {attribute.description && (
              <Text className="mt-1 text-xs leading-4 text-gray-500">
                {attribute.description.replace(/<[^>]*>/g, '')}
              </Text>
            )}
          </View>
        );

      case 'select':
        return (
          <View key={attribute.name} className="mb-4">
            <Text className="mb-2 text-sm font-medium text-gray-700">
              {attribute.title}
              {attribute.required && <Text className="text-red-500"> *</Text>}
            </Text>
            <CustomSelector
              value={String(value)}
              placeholder="Seleccionar..."
              options={attribute.options || []}
              onSelect={(selectedValue) => handleAttributeChange(attribute.name, selectedValue)}
              showPicker={showAttributePicker === attribute.name}
              setShowPicker={(show) => setShowAttributePicker(show ? attribute.name : null)}
            />
            {attribute.description && (
              <Text className="mt-1 text-xs leading-4 text-gray-500">
                {attribute.description.replace(/<[^>]*>/g, '')}
              </Text>
            )}
          </View>
        );

      case 'integer':
        return (
          <View key={attribute.name} className="mb-4">
            <Text className="mb-2 text-sm font-medium text-gray-700">
              {attribute.title}
              {attribute.required && <Text className="text-red-500"> *</Text>}
            </Text>
            <TextInput
              value={String(value)}
              onChangeText={(text) => {
                const numValue = parseInt(text) || 0;
                handleAttributeChange(attribute.name, numValue);
              }}
              placeholder={`Ingrese ${attribute.title.toLowerCase()}`}
              keyboardType="numeric"
              className="h-12 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 shadow-sm"
            />
            {attribute.description && (
              <Text className="mt-1 text-xs leading-4 text-gray-500">
                {attribute.description.replace(/<[^>]*>/g, '')}
              </Text>
            )}
          </View>
        );

      default:
        return (
          <View key={attribute.name} className="mb-4">
            <Text className="mb-2 text-sm font-medium text-gray-700">
              {attribute.title}
              {attribute.required && <Text className="text-red-500"> *</Text>}
            </Text>
            <TextInput
              value={String(value)}
              onChangeText={(text) => handleAttributeChange(attribute.name, text)}
              placeholder={`Ingrese ${attribute.title.toLowerCase()}`}
              className="h-12 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 shadow-sm"
            />
            {attribute.description && (
              <Text className="mt-1 text-xs leading-4 text-gray-500">
                {attribute.description.replace(/<[^>]*>/g, '')}
              </Text>
            )}
          </View>
        );
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent={true} onRequestClose={handleCancel}>
      <View className="flex-1 items-center justify-center bg-black/50 px-2">
        <View
          className="w-full max-w-md overflow-hidden rounded-2xl bg-white"
          style={{
            shadowColor: '#000',
            shadowOffset: {
              width: 0,
              height: 10,
            },
            shadowOpacity: 0.25,
            shadowRadius: 20,
            elevation: 15,
          }}>
          {/* Header destacado */}
          <View className="bg-blue-600 px-6 py-5">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <View className="mb-1 flex-row items-center">
                  <Ionicons name="terminal" size={24} color="white" />
                  <Text className="ml-3 text-xl font-bold text-white">Enviar Comando</Text>
                </View>
                <Text className="text-sm font-medium text-blue-50">{deviceName}</Text>
              </View>
              <TouchableOpacity
                onPress={handleCancel}
                className="h-10 w-10 items-center justify-center rounded-full"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)' }}>
                <Ionicons name="close" size={22} color="white" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Content */}
          <View className="max-h-96">
            <ScrollView className="px-6 py-5">
              {isLoading ? (
                <View className="items-center justify-center py-12">
                  <ActivityIndicator size="large" color="#3B82F6" />
                  <Text className="mt-4 font-medium text-gray-600">Cargando comandos...</Text>
                </View>
              ) : commandSentSuccessfully ? (
                // Pantalla de éxito
                <View className="items-center justify-center py-8">
                  <View className="mb-6 h-20 w-20 items-center justify-center rounded-full bg-green-100">
                    <Ionicons name="checkmark-circle" size={48} color="#059669" />
                  </View>
                  <Text className="mb-2 text-xl font-bold text-gray-800">¡Comando Enviado!</Text>
                  <Text className="mb-4 text-center text-gray-600">
                    El comando &quot;{sentCommandTitle}&quot; ha sido enviado al backend
                    correctamente.
                  </Text>
                  <Text className="mb-6 text-center text-sm text-gray-500">
                    Para verificar el estado del comando, puedes consultar el historial de comandos
                    enviados.
                  </Text>
                </View>
              ) : (
                <>
                  {/* Selector de comando */}
                  <View className="mb-5">
                    <Text className="mb-3 text-sm font-semibold text-gray-800">
                      Comando <Text className="text-red-500">*</Text>
                    </Text>
                    <CustomSelector
                      value={selectedCommandType}
                      placeholder="Seleccionar comando..."
                      options={commands.map((cmd) => ({ id: cmd.type, title: cmd.title }))}
                      onSelect={handleCommandChange}
                      showPicker={showCommandPicker}
                      setShowPicker={setShowCommandPicker}
                    />
                  </View>

                  {/* Atributos dinámicos */}
                  {selectedCommand?.attributes && selectedCommand.attributes.length > 0 && (
                    <View className="mb-4">
                      <Text className="mb-4 border-b border-gray-200 pb-2 text-base font-semibold text-gray-800">
                        Parámetros del comando
                      </Text>
                      {selectedCommand.attributes.map(renderAttributeInput)}
                    </View>
                  )}
                </>
              )}
            </ScrollView>
          </View>

          {/* Footer con botones */}
          {!isLoading && (
            <View className="border-t border-gray-200 bg-gray-50 px-6 py-4">
              {commandSentSuccessfully ? (
                // Botones para pantalla de éxito
                <View className="flex-row gap-3">
                  <TouchableOpacity
                    onPress={handleSendAnother}
                    className="flex-1 items-center justify-center rounded-lg border-2 border-gray-300 bg-white py-3 shadow-sm">
                    <Text className="font-semibold text-gray-700">Enviar Otro</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={handleViewSentCommands}
                    className="flex-1 items-center justify-center rounded-lg border-2 border-blue-600 bg-blue-600 py-3 shadow-md">
                    <View className="flex-row items-center">
                      <Ionicons name="list" size={16} color="white" />
                      <Text className="ml-2 font-semibold text-white">Ver Comandos</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              ) : (
                // Botones normales para envío
                <View className="flex-row gap-3">
                  <TouchableOpacity
                    onPress={handleCancel}
                    className="flex-1 items-center justify-center rounded-lg border-2 border-gray-300 bg-white py-3 shadow-sm">
                    <Text className="font-semibold text-gray-700">Cancelar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={handleSendCommand}
                    disabled={!selectedCommandType || isSending}
                    className={`flex-1 items-center justify-center rounded-lg py-3 shadow-md ${
                      selectedCommandType && !isSending
                        ? 'border-2 border-blue-600 bg-blue-600'
                        : 'border-2 border-gray-300 bg-gray-300'
                    }`}>
                    {isSending ? (
                      <View className="flex-row items-center">
                        <ActivityIndicator size="small" color="white" />
                        <Text className="ml-2 font-semibold text-white">Enviando...</Text>
                      </View>
                    ) : (
                      <View className="flex-row items-center">
                        <Ionicons name="send" size={16} color="white" />
                        <Text className="ml-2 font-semibold text-white">Enviar Comando</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

export default DeviceCommandModal;
