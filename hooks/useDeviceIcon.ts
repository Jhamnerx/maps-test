import { useEffect, useState } from 'react';
import { ImageUtils } from '../utils/imageUtils';

interface DeviceIconState {
  base64Icon: string | null;
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook similar al getMarkerIcon de Flutter
 * Descarga una imagen, la convierte a base64 y la retorna para usar en Image
 */
export function useDeviceIcon(iconUrl: string, fallbackUrl?: string) {
  const [state, setState] = useState<DeviceIconState>({
    base64Icon: null,
    isLoading: false,
    error: null,
  });

  useEffect(() => {
    if (!iconUrl) {
      setState({ base64Icon: null, isLoading: false, error: null });
      return;
    }

    let isCancelled = false;

    const processIcon = async () => {
      if (isCancelled) return;

      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        // Descargar imagen (similar a fetchAndCacheImages en Flutter)
        let cachedPath = await ImageUtils.fetchAndCacheImage(iconUrl);

        // Si falla y hay fallback, intentar con fallback
        if (!cachedPath && fallbackUrl) {
          console.log(`🔄 Intentando con fallback: ${fallbackUrl}`);
          cachedPath = await ImageUtils.fetchAndCacheImage(fallbackUrl);
        }

        if (!isCancelled && cachedPath) {
          // Convertir a base64 (similar a getMarkerIcon en Flutter)
          const fileName = ImageUtils.extractFileName(cachedPath);
          const base64Result = await ImageUtils.getMarkerIcon(fileName);

          if (base64Result) {
            setState({
              base64Icon: base64Result,
              isLoading: false,
              error: null,
            });
          } else {
            setState({
              base64Icon: null,
              isLoading: false,
              error: 'Failed to convert image to base64',
            });
          }
        } else if (!isCancelled) {
          setState({
            base64Icon: null,
            isLoading: false,
            error: 'Failed to download image',
          });
        }
      } catch (error) {
        if (!isCancelled) {
          setState({
            base64Icon: null,
            isLoading: false,
            error: error instanceof Error ? error.message : 'Unknown error',
          });
        }
      }
    };

    processIcon();

    return () => {
      isCancelled = true;
    };
  }, [iconUrl, fallbackUrl]);

  return state;
}
