import { api } from './apiClient';
import AsyncStorage from '@react-native-async-storage/async-storage';

const HASH_KEY = 'user_api_hash';
const PERMS_KEY = 'user_permissions';
const USER_SETUP_DATA_KEY = 'user_setup_data';

export interface PermissionSet {
  view: boolean;
  edit: boolean;
  remove: boolean;
}
export interface Permissions {
  [resource: string]: PermissionSet;
}

export interface LoginResponse {
  status: number;
  user_api_hash: string;
  permissions: Permissions;
}

export interface UserSetupData {
  item: {
    id: number;
    email: string;
    phone_number: string;
    lang: string;
    timezone_id: number;
    unit_of_distance: string;
    unit_of_capacity: string;
    unit_of_altitude: string;
    duration_format: string;
    week_start_day: number;
    top_toolbar_open: number;
    ungrouped_open: any;
    map_controls: any;
    settings: any;
    group_id?: number; // Añadir group_id como opcional
  };
  status: number;
}

/**
 * POST /login
 * multipart/form-data { email, password, as? }
 * 200 → { status, user_api_hash, permissions } :contentReference[oaicite:1]{index=1}
 * 401 → { status, message }
 */
export async function login(
  email: string,
  password: string,
  asUser?: string
): Promise<LoginResponse> {
  const endpoint = `/login?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}${asUser ? `&as=${encodeURIComponent(asUser)}` : ''}`;

  try {
    console.log('🌐 Realizando petición de login...');
    console.log('🔍 LOGIN REQUEST:', {
      endpoint,
      email: email.substring(0, 3) + '***', // Solo mostrar primeros 3 caracteres por seguridad
      timestamp: new Date().toISOString(),
    });

    const res = await api.post<LoginResponse>(endpoint, null, {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Accept: 'application/json',
      },
      timeout: 15000, // 15 segundos timeout
    });

    console.log('📡 LOGIN RESPONSE STATUS:', res.status);
    console.log('📡 LOGIN RESPONSE HEADERS:', res.headers);
    console.log('📡 LOGIN RESPONSE DATA TYPE:', typeof res.data);
    console.log('📡 LOGIN RESPONSE DATA:', res.data);

    const data = res.data;

    // Log detallado de la estructura de datos
    console.log('🔍 LOGIN DATA ANALYSIS:', {
      hasUserApiHash: !!data.user_api_hash,
      userApiHashType: typeof data.user_api_hash,
      userApiHashLength: data.user_api_hash?.length,
      hasPermissions: !!data.permissions,
      permissionsType: typeof data.permissions,
      permissionsKeys: data.permissions ? Object.keys(data.permissions) : 'no-permissions',
      allKeys: Object.keys(data),
    });

    // Verificar permisos específicamente
    if (data.permissions) {
      Object.keys(data.permissions).forEach((permKey) => {
        const permission = data.permissions[permKey];

        if (Array.isArray(permission)) {
        } else if (permission === null) {
          console.warn(`⚠️ ${permKey} es null`);
        }
      });
    }

    // Validar que la respuesta tenga los datos necesarios
    if (!data.user_api_hash) {
      console.error('❌ RESPUESTA INCOMPLETA: No hay user_api_hash');
      throw new Error('Respuesta del servidor incompleta');
    }

    // Almacena hash y permisos para uso posterior
    console.log('💾 Guardando datos en AsyncStorage...');
    await AsyncStorage.setItem(HASH_KEY, data.user_api_hash);
    await AsyncStorage.setItem(PERMS_KEY, JSON.stringify(data.permissions));

    // IMPORTANTE: Cargar datos del usuario después del login exitoso
    console.log('👤 Cargando datos del usuario después del login...');
    try {
      const userSetupData = await loadUserSetupData();
      if (userSetupData) {
        console.log('✅ Datos del usuario cargados y guardados:', {
          userId: userSetupData.item.id,
          email: userSetupData.item.email,
          groupId: userSetupData.item.group_id || 'no-group',
        });
      } else {
        console.warn('⚠️ No se pudieron cargar los datos del usuario');
      }
    } catch (userDataError) {
      console.error('❌ Error cargando datos del usuario:', userDataError);
      // No fallar el login por esto, pero log el error
    }

    console.log('✅ LOGIN COMPLETADO - Datos guardados correctamente');
    return data;
  } catch (error: any) {
    console.error('🚨 Error en login:', error);

    // Error de red o timeout
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      const timeoutError = new Error('La conexión tardó demasiado. Inténtalo de nuevo.');
      (timeoutError as any).code = 'TIMEOUT_ERROR';
      throw timeoutError;
    }

    // Error de red
    if (error.code === 'NETWORK_ERROR' || !error.response) {
      const networkError = new Error('Error de conexión. Verifica tu internet.');
      (networkError as any).code = 'NETWORK_ERROR';
      throw networkError;
    }

    // Si la respuesta es 401, arroja el mensaje personalizado
    if (error.response && error.response.status === 401) {
      throw new Error(error.response.data?.message || 'Credenciales incorrectas');
    }

    // Error del servidor
    if (error.response && error.response.status >= 500) {
      throw new Error('Error del servidor. Inténtalo más tarde.');
    }

    // Otros errores
    throw new Error(error.message || 'Error inesperado durante el login');
  }
}

/**
 * Carga los datos del usuario desde el API y almacena en storage
 */
export async function loadUserSetupData(): Promise<UserSetupData | null> {
  try {
    console.log('👤 [loadUserSetupData] Iniciando carga de datos del usuario...');

    // Intentar cargar desde storage primero
    const storedData = await AsyncStorage.getItem(USER_SETUP_DATA_KEY);
    if (storedData) {
      const userData = JSON.parse(storedData);
      // Verificar si los datos son recientes (menos de 1 hora)
      const oneHourAgo = Date.now() - 60 * 60 * 1000;
      if (userData.timestamp && userData.timestamp > oneHourAgo) {
        console.log('📱 [loadUserSetupData] Usando datos del storage (recientes):', {
          userId: userData.data?.item?.id,
          timestamp: new Date(userData.timestamp).toLocaleString(),
        });
        return userData.data;
      } else {
        console.log('⏰ [loadUserSetupData] Datos del storage obsoletos, cargando desde API...');
      }
    } else {
      console.log('📱 [loadUserSetupData] No hay datos en storage, cargando desde API...');
    }

    // Cargar datos frescos del API
    console.log('🌐 [loadUserSetupData] Realizando petición a /edit_setup_data...');
    const response = await api.get<UserSetupData>('/edit_setup_data');

    console.log('📡 [loadUserSetupData] Respuesta recibida:', {
      status: response.status,
      hasData: !!response.data,
      userId: response.data?.item?.id,
      userEmail: response.data?.item?.email,
      groupId: response.data?.item?.group_id,
    });

    const userData = response.data;

    // Almacenar en storage con timestamp
    const dataToStore = {
      data: userData,
      timestamp: Date.now(),
    };

    console.log('💾 [loadUserSetupData] Guardando datos en storage...');
    await AsyncStorage.setItem(USER_SETUP_DATA_KEY, JSON.stringify(dataToStore));

    console.log('✅ [loadUserSetupData] Datos del usuario cargados y guardados correctamente');
    return userData;
  } catch (error) {
    console.error('🚨 [loadUserSetupData] Error cargando datos del usuario:', error);
    console.error(
      '🚨 [loadUserSetupData] Error stack:',
      error instanceof Error ? error.stack : 'No stack'
    );

    // Intentar usar datos del storage como fallback
    try {
      console.log('🔄 [loadUserSetupData] Intentando fallback con datos del storage...');
      const storedData = await AsyncStorage.getItem(USER_SETUP_DATA_KEY);
      if (storedData) {
        const userData = JSON.parse(storedData);
        console.log('📱 [loadUserSetupData] Usando datos del storage como fallback');
        return userData.data;
      }
    } catch (fallbackError) {
      console.error('❌ [loadUserSetupData] Error en fallback:', fallbackError);
    }

    console.log('❌ [loadUserSetupData] No se pudieron cargar datos del usuario');
    return null;
  }
}

/**
 * GET /password_reminder
 * body { email }
 * 200 → { success } :contentReference[oaicite:2]{index=2}
 */
export async function requestPasswordReset(email: string): Promise<{ success: number }> {
  const endpoint = `/password_reminder?email=${encodeURIComponent(email)}`;

  const res = await api.get<{ success: number }>(endpoint, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      Accept: 'application/json',
    },
    timeout: 15000,
  });

  return res.data;
}

/**
 * POST /password_reminder
 * body { email, code, password }
 * 200 → { success }
 * 401 → { status, message }
 * 422 → string
 */
export async function changePassword(params: {
  email: string;
  code: string;
  password: string;
}): Promise<{ success: number }> {
  try {
    console.log('🔑 [changePassword] Iniciando cambio de contraseña...');
    console.log('🔍 [changePassword] REQUEST PARAMS:', {
      email: params.email.substring(0, 3) + '***',
      code: params.code,
      codeLength: params.code.length,
      password: '***' + params.password.substring(params.password.length - 3),
      passwordLength: params.password.length,
      fullParams: params,
    });

    const res = await api.post<{ success: number }>('/password_reminder', params, {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Accept: 'application/json',
      },
      timeout: 15000,
    });

    console.log('📡 [changePassword] RESPONSE SUCCESS:', {
      status: res.status,
      data: res.data,
      headers: res.headers,
    });

    return res.data;
  } catch (error: any) {
    console.error('🚨 [changePassword] ERROR CAUGHT:', {
      message: error?.message,
      status: error?.response?.status,
      statusText: error?.response?.statusText,
      responseData: error?.response?.data,
      requestData: error?.config?.data,
      requestUrl: error?.config?.url,
      requestMethod: error?.config?.method,
      requestHeaders: error?.config?.headers,
    });

    // Re-throw para que el componente lo maneje
    throw error;
  }
}

/** Borra hash y permisos para desloguear al usuario */
export async function logout(): Promise<void> {
  await AsyncStorage.removeItem(HASH_KEY);
  await AsyncStorage.removeItem(PERMS_KEY);
  await AsyncStorage.removeItem(USER_SETUP_DATA_KEY);
}
