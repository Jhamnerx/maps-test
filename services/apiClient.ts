import axios from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import config from '../config';

const HASH_KEY = 'user_api_hash';

let baseURL = config.defaultServer;

export function setServer(url: string) {
  baseURL = url;
  api.defaults.baseURL = `${baseURL}/api`;
}

export const api = axios.create({
  baseURL: `${baseURL}/api`,
  timeout: 15000, // 15 segundos
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Interceptor para añadir user_api_hash en cada petición como query param
api.interceptors.request.use(
  async (cfg: InternalAxiosRequestConfig) => {
    try {
      const hash = await AsyncStorage.getItem(HASH_KEY);

      if (hash) {
        cfg.params = { ...(cfg.params || {}), user_api_hash: hash };
      }
      return cfg;
    } catch (error) {
      console.warn('⚠️ Error obteniendo hash de usuario:', error);
      return cfg;
    }
  },
  (error) => {
    console.error('🚨 Error en interceptor de request:', error);
    return Promise.reject(error);
  }
);

// Interceptor para manejar respuestas y errores
api.interceptors.response.use(
  (response) => {
    // Log detallado de todas las respuestas para debugging
    // console.log('📡 RESPONSE INTERCEPTOR:', {
    //   url: response.config.url,
    //   method: response.config.method?.toUpperCase(),
    //   status: response.status,
    //   headers: response.headers,
    //   dataType: typeof response.data,
    //   dataKeys:
    //     response.data && typeof response.data === 'object'
    //       ? Object.keys(response.data)
    //       : 'no-object',
    //   data: response.data,
    // });

    return response;
  },
  (error) => {
    console.error('🚨 ERROR INTERCEPTOR:', {
      message: error.message,
      code: error.code,
      url: error.config?.url,
      method: error.config?.method?.toUpperCase(),
      status: error.response?.status,
      responseData: error.response?.data,
      stack: error.stack,
    });

    // Agregar información adicional al error
    if (error.code === 'ECONNABORTED') {
      error.message = 'Timeout de conexión';
    } else if (!error.response) {
      error.message = 'Error de red';
    }

    return Promise.reject(error);
  }
);
