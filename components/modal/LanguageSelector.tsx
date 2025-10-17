import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Modal from 'react-native-modal';
import { Ionicons } from '@expo/vector-icons';
import EsFlag from '../../assets/icons/svg/EsFlag';
import GbFlag from '../../assets/icons/svg/GbFlag';

export type Language = 'es' | 'en';

export const LanguageButton = ({ lang, onPress }: { lang: Language; onPress: () => void }) => (
  <TouchableOpacity className="flex-row items-center" onPress={onPress}>
    <Ionicons name="chevron-down" size={18} color="white" style={{ marginRight: 6 }} />
    {lang === 'es' ? <EsFlag width={24} height={16} /> : <GbFlag width={24} height={16} />}
  </TouchableOpacity>
);

export const LanguageSelectorModal = ({
  visible,
  onClose,
  lang,
  onSelect,
}: {
  visible: boolean;
  onClose: () => void;
  lang: Language;
  onSelect: (lang: Language) => void;
}) => (
  <Modal
    isVisible={visible}
    onBackdropPress={onClose}
    onBackButtonPress={onClose}
    backdropOpacity={0.4}
    animationIn="fadeIn"
    animationOut="fadeOut">
    <View className="flex-1 items-center justify-center">
      <View className="min-w-[240px] items-center rounded-2xl bg-white p-8 shadow-lg">
        <Text className="mb-4 text-lg font-bold text-gray-800">Selecciona idioma</Text>
        <TouchableOpacity
          className={`mb-3 w-full flex-row items-center justify-between ${lang === 'es' ? 'opacity-100' : 'opacity-70'}`}
          onPress={() => onSelect('es')}>
          <View className="flex-row items-center">
            <View className="mr-3 h-[18px] w-7">
              <EsFlag width={28} height={18} className="rounded-sm" />
            </View>
            <Text className="text-base font-bold text-gray-800">Español</Text>
          </View>
          <View className="w-5">
            {lang === 'es' && <Ionicons name="checkmark" size={20} color="#21a366" />}
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          className={`mb-3 w-full flex-row items-center justify-between ${lang === 'en' ? 'opacity-100' : 'opacity-70'}`}
          onPress={() => onSelect('en')}>
          <View className="flex-row items-center">
            <View className="mr-3 h-[18px] w-7">
              <GbFlag width={28} height={18} className="rounded-sm" />
            </View>
            <Text className="text-base font-bold text-gray-800">English</Text>
          </View>
          <View className="w-5">
            {lang === 'en' && <Ionicons name="checkmark" size={20} color="#21a366" />}
          </View>
        </TouchableOpacity>
        <TouchableOpacity onPress={onClose} className="mt-2">
          <Text className="font-bold text-emerald-600">Cerrar</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);
