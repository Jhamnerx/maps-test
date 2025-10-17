import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Device } from '../../models/Device';
import { ServiceService, DeviceService } from '../../services/serviceService';
import { useTranslation } from 'react-i18next';

interface ServicesModalProps {
  visible: boolean;
  onClose: () => void;
  device: Device;
  services: DeviceService[];
  loadingServices: boolean;
}

export default function ServicesModal({
  visible,
  onClose,
  device,
  services,
  loadingServices,
}: ServicesModalProps) {
  const { t } = useTranslation();

  // Obtener icono basado en el tipo de servicio y expiración
  const getServiceIcon = (
    serviceName: string,
    expirationType: string
  ): keyof typeof Ionicons.glyphMap => {
    // Primero verificar el tipo de expiración
    switch (expirationType) {
      case 'odometer':
        return 'speedometer';
      case 'days':
        return 'calendar';
      case 'engine_hours':
        return 'time';
    }

    // Luego verificar el nombre del servicio
    const name = serviceName.toLowerCase();
    if (name.includes('seguro') || name.includes('insurance')) return 'shield-checkmark';
    if (name.includes('aceite') || name.includes('oil')) return 'water';
    if (name.includes('revision') || name.includes('mantenimiento') || name.includes('maintenance'))
      return 'build';
    if (name.includes('inspeccion') || name.includes('inspection')) return 'search';
    if (name.includes('llanta') || name.includes('tire') || name.includes('rueda'))
      return 'ellipse';
    if (name.includes('combustible') || name.includes('fuel') || name.includes('gasolina'))
      return 'car';
    if (name.includes('bateria') || name.includes('battery')) return 'battery-half';
    if (name.includes('freno') || name.includes('brake')) return 'stop-circle';
    if (name.includes('bujia') || name.includes('spark')) return 'flash';
    if (name.includes('filtro') || name.includes('filter')) return 'funnel';

    return 'settings';
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}>
      <View className="flex-1 bg-gradient-to-b from-slate-50 to-white">
        {/* Header del modal mejorado */}
        <View className="border-b border-slate-200 bg-white px-4 py-4 shadow-sm">
          <View className="flex-row items-center justify-between">
            <View className="flex-1 flex-row items-center">
              <View className="mr-3 rounded-full bg-blue-100 p-2">
                <Ionicons name="construct" size={20} color="#2563eb" />
              </View>
              <View className="flex-1">
                <Text className="text-lg font-bold text-slate-800">
                  {t('fleet.services.title')}
                </Text>
                <Text className="text-sm text-slate-600" numberOfLines={1}>
                  {device.name}
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} className="rounded-full bg-slate-100 p-2">
              <Ionicons name="close" size={20} color="#64748b" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Lista de servicios */}
        <ScrollView className="flex-1 p-4">
          {loadingServices ? (
            <View className="flex-1 items-center justify-center py-16">
              <View className="items-center">
                <View className="mb-4 rounded-full bg-blue-100 p-4">
                  <Ionicons name="sync" size={32} color="#2563eb" />
                </View>
                <Text className="mb-2 text-lg font-medium text-slate-700">
                  {t('fleet.services.loading')}
                </Text>
                <Text className="text-center text-sm text-slate-500">
                  {t('fleet.services.loadingDetails')}
                </Text>
              </View>
            </View>
          ) : services.length > 0 ? (
            services.map((service, index) => {
              const progress = ServiceService.getServiceProgress(service);
              const statusInfo = ServiceService.getServiceStatus(service);
              const icon = getServiceIcon(service.name, service.expiration_by);

              return (
                <View
                  key={service.id || index}
                  className="mb-4 overflow-hidden rounded-2xl bg-white shadow-lg"
                  style={{ elevation: 3 }}>
                  {/* Header del servicio con gradiente de estado */}
                  <View className="px-4 py-3" style={{ backgroundColor: statusInfo.color + '15' }}>
                    <View className="flex-row items-center justify-between">
                      <View className="mr-3 flex-1">
                        <View className="mb-1 flex-row items-center">
                          <View
                            className="mr-3 rounded-full p-2"
                            style={{ backgroundColor: statusInfo.color + '25' }}>
                            <Ionicons name={icon} size={20} color={statusInfo.color} />
                          </View>
                          <View className="flex-1">
                            <Text className="text-lg font-bold text-slate-800" numberOfLines={1}>
                              {service.name}
                            </Text>
                            <View className="mt-1 flex-row items-center">
                              <Ionicons name={icon} size={12} color="#64748b" />
                              <Text className="ml-1 text-xs text-slate-600">
                                {t('fleet.services.calculatedBy')}:{' '}
                                {t(`fleet.services.types.${service.expiration_by}`)}
                              </Text>
                            </View>
                          </View>
                        </View>
                      </View>

                      {/* Badge de estado */}
                      <View
                        className="rounded-full px-3 py-1"
                        style={{ backgroundColor: statusInfo.color }}>
                        <Text className="text-xs font-bold text-white">
                          {progress.percentage.toFixed(0)}%
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Contenido principal */}
                  <View className="px-4 py-3">
                    {!progress.sensorConfigured ? (
                      /* Vista para servicios sin sensor configurado */
                      <View className="items-center py-4">
                        <View className="mb-3 rounded-full bg-orange-100 p-3">
                          <Ionicons name="warning" size={24} color="#d97706" />
                        </View>
                        <Text className="mb-2 text-center text-sm font-medium text-slate-700">
                          {t('fleet.services.sensorNotConfigured')}
                        </Text>
                        <Text className="mb-4 text-center text-xs text-slate-500">
                          {t('fleet.services.sensorRequired')}
                        </Text>
                        <View className="w-full rounded-lg border border-orange-200 bg-orange-50 p-3">
                          <Text className="text-center text-xs text-orange-700">
                            {service.expiration_by === 'odometer'
                              ? t('fleet.services.configureOdometerSensor')
                              : service.expiration_by === 'engine_hours'
                                ? t('fleet.services.configureEngineHoursSensor')
                                : t('fleet.services.sensorNotConfigured')}
                          </Text>
                        </View>
                      </View>
                    ) : (
                      /* Vista normal para servicios con sensor configurado */
                      <>
                        {/* Métricas en tarjetas */}
                        <View className="mb-4 flex-row justify-between">
                          <View className="mr-2 flex-1 rounded-xl bg-slate-50 p-3">
                            <View className="mb-1 flex-row items-center">
                              <Ionicons name="trending-up" size={14} color="#059669" />
                              <Text className="ml-1 text-xs font-medium text-slate-600">
                                {t('fleet.services.used')}
                              </Text>
                            </View>
                            <Text className="text-lg font-bold text-slate-800">
                              {((progress.total * progress.percentage) / 100).toFixed(0)}
                            </Text>
                            <Text className="text-xs text-slate-500">{progress.unit}</Text>
                          </View>

                          <View className="ml-2 flex-1 rounded-xl bg-slate-50 p-3">
                            <View className="mb-1 flex-row items-center">
                              <Ionicons name="alert-circle" size={14} color="#dc2626" />
                              <Text className="ml-1 text-xs font-medium text-slate-600">
                                {t('fleet.services.remaining')}
                              </Text>
                            </View>
                            <Text className="text-lg font-bold text-slate-800">
                              {progress.remaining}
                            </Text>
                            <Text className="text-xs text-slate-500">{progress.unit}</Text>
                          </View>
                        </View>

                        {/* Barra de progreso mejorada */}
                        <View className="mb-4">
                          <View className="mb-2 flex-row items-center justify-between">
                            <Text className="text-sm font-medium text-slate-700">
                              {t('fleet.services.progressTitle')}
                            </Text>
                            <Text className="text-sm font-bold" style={{ color: statusInfo.color }}>
                              {progress.percentage.toFixed(1)}%
                            </Text>
                          </View>
                          <View className="h-3 overflow-hidden rounded-full bg-slate-200">
                            <View
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.min(100, Math.max(0, progress.percentage))}%`,
                                backgroundColor: statusInfo.color,
                              }}
                            />
                          </View>
                          <View className="mt-1 flex-row justify-between">
                            <Text className="text-xs text-slate-500">
                              {t('fleet.services.start')}: {service.last_service}
                            </Text>
                            <Text className="text-xs text-slate-500">
                              {t('fleet.services.total')}: {progress.total} {progress.unit}
                            </Text>
                          </View>
                        </View>
                      </>
                    )}

                    {/* Estado del servicio con diseño mejorado */}
                    <View className="flex-row items-center justify-between">
                      <View className="flex-row items-center">
                        <Ionicons
                          name={statusInfo.icon as keyof typeof Ionicons.glyphMap}
                          size={16}
                          color={statusInfo.color}
                        />
                        <Text
                          className="ml-2 text-sm font-medium"
                          style={{ color: statusInfo.color }}>
                          {t(`fleet.services.status.${statusInfo.status}`)}
                        </Text>
                      </View>

                      {service.description && (
                        <TouchableOpacity>
                          <Ionicons name="information-circle-outline" size={20} color="#64748b" />
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                </View>
              );
            })
          ) : (
            <View className="flex-1 items-center justify-center py-16">
              <View className="items-center">
                <View className="mb-4 rounded-full bg-slate-100 p-4">
                  <Ionicons name="construct-outline" size={32} color="#64748b" />
                </View>
                <Text className="mb-2 text-lg font-medium text-slate-700">
                  {t('fleet.services.noServicesTitle')}
                </Text>
                <Text className="max-w-xs text-center text-sm text-slate-500">
                  {t('fleet.services.noServices')}
                </Text>
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}
