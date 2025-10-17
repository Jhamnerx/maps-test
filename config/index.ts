import Constants from 'expo-constants';

export interface ServerConfig {
  name: string;
  url: string;
}

export interface CompanyInfo {
  name: string;
  description: string;
  address: string;
  phone: string;
  email: string;
  aboutUs: string;
  support: {
    hours: string;
    phone: string;
    whatsapp: string;
  };
  monitoring: {
    whatsapp: string;
  };
  socialMedia: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
    youtube?: string;
    tiktok?: string;
  };
  website: string;
}

// Configuración de variables de entorno
export const envConfig = {
  // Configuración de polling por defecto
  POLLING_FREQUENCY: Number(Constants.expoConfig?.extra?.POLLING_FREQUENCY) || 5, // segundos
  POLLING_BACKGROUND_FREQUENCY:
    Number(Constants.expoConfig?.extra?.POLLING_BACKGROUND_FREQUENCY) || 30, // segundos

  // Configuración de mapa
  MAP_DEFAULT_ZOOM: Number(Constants.expoConfig?.extra?.MAP_DEFAULT_ZOOM) || 10,
  MAP_MIN_MOVING_SPEED: Number(Constants.expoConfig?.extra?.MAP_MIN_MOVING_SPEED) || 0.5, // km/h
};

export default {
  appName: 'talentus-gpswox',
  version: '1.2.5',
  defaultServer: 'https://plataforma.talentustechnology.com',

  // Configuración de imágenes
  images: {
    logoLogin: require('../assets/images/logo-login.png'), // Logo para la pantalla de login
    logo: require('../assets/images/logo.png'), // Logo principal
  },

  // Configuración de redes sociales para login
  socialLogin: {
    active: true,
    facebook: 'https://facebook.com/talentusgps',
    whatsapp: '51999888777', // Número sin el + ni espacios
  },

  servers: [
    { name: 'Producción', url: 'https://api.gpswox.com' },
    { name: 'Staging', url: 'https://staging.api.gpswox.com' },
  ] as ServerConfig[],
  company: {
    name: 'Talentus',
    description: 'Soluciones GPS avanzadas para el seguimiento y gestión de flotas',
    address: 'Av. Principal 123, Lima, Perú',
    phone: '+51 987 654 321',
    email: 'soporte@talentusgps.com',
    aboutUs:
      'Talentus GPS es una empresa líder en soluciones de monitoreo y rastreo satelital para vehículos y flotas. Contamos con más de 10 años de experiencia en el mercado, brindando servicios de alta calidad y confiabilidad.',
    support: {
      hours: 'Lunes a Viernes 9am - 6pm',
      phone: '+51 999 888 777',
      whatsapp: 'https://wa.me/51999888777',
    },
    monitoring: {
      whatsapp: 'https://wa.me/51988777666',
    },
    socialMedia: {
      facebook: 'https://facebook.com/talentusgps',
      instagram: 'https://instagram.com/talentusgps',
      twitter: 'https://x.com/talentusgps',
      linkedin: 'https://linkedin.com/company/talentusgps',
      youtube: 'https://youtube.com/talentusgps',
      tiktok: 'https://tiktok.com/@talentusgps',
    },
    website: 'https://www.talentusgps.com',
  } as CompanyInfo,
};
