import { api } from './apiClient';

class AddressService {
  /**
   * Obtiene la dirección basada en coordenadas lat/lng
   */
  async getAddress(lat: number, lng: number): Promise<string> {
    try {
      const response = await api.get<string>('/address', {
        params: {
          lat,
          lng,
        },
      });

      console.log('📍 Respuesta de la API de dirección:', response.data);
      console.log('📍 Status code:', response.status);
      console.log('📍 Latitud:', lat, 'Longitud:', lng);

      // Si el status code es exitoso (200-299)
      if (response.status >= 200 && response.status < 300) {
        // Verificar si la respuesta contiene el mensaje de error
        if (response.data === 'Unable to geocode') {
          return 'No se pudo obtener la dirección';
        }

        // Retornar la dirección directamente
        return response.data || 'Dirección no disponible';
      }

      return 'Dirección no disponible';
    } catch (error) {
      console.log('❌ Error al obtener dirección:', error);
      return 'Error al obtener dirección';
    }
  }
}

export default new AddressService();
