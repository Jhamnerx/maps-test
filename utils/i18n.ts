import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';

// Importa los recursos de traducciones
import es from './translations/es.json';
import en from './translations/en.json';

const resources = {
  es: {
    common: es.common,
  },
  en: {
    common: en.common,
  },
};

const LANG_CODES = Object.keys(resources);

const LANGUAGE_DETECTOR = {
  type: 'languageDetector' as const,
  async: true,
  detect: async (callback: (lng: string) => void) => {
    // Intenta obtener el idioma guardado
    const savedLanguage = await AsyncStorage.getItem('user-language');
    if (savedLanguage) {
      return callback(savedLanguage);
    }

    // Si no hay idioma guardado, usa el idioma del dispositivo
    const deviceLanguage = Localization.getLocales()[0]?.languageCode || 'es';

    // Verifica si el idioma del dispositivo está soportado
    const languageCode = LANG_CODES.includes(deviceLanguage) ? deviceLanguage : 'es';

    callback(languageCode);
  },
  init: () => {},
  cacheUserLanguage: async (language: string) => {
    await AsyncStorage.setItem('user-language', language);
  },
};

i18n
  .use(LANGUAGE_DETECTOR)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'es',
    ns: ['common'], // namespaces disponibles
    defaultNS: 'common', // namespace por defecto
    react: {
      useSuspense: false,
    },
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
