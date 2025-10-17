import * as FileSystem from 'expo-file-system';

/**
 * Utilidades para manejo de imágenes de dispositivos
 * Similar a la clase Util de Flutter
 */
export class ImageUtils {
  /**
   * Extrae el nombre del archivo de una URL
   * Equivalente a extractFileName de Flutter
   */
  static extractFileName(path: string): string {
    return path.split('/').pop() || 'unknown.png';
  }

  /**
   * Descarga una imagen y la guarda en caché
   * Similar a fetchAndCacheImages de Flutter
   */
  static async fetchAndCacheImage(imageUrl: string): Promise<string | null> {
    try {
      const fileName = this.extractFileName(imageUrl);
      const localPath = `${FileSystem.cacheDirectory}${fileName}`;

      // Verificar si ya existe en caché
      const fileInfo = await FileSystem.getInfoAsync(localPath);

      if (fileInfo.exists) {
        console.log(`🎯 Imagen ya en caché: ${localPath}`);
        return localPath;
      }

      console.log(`📥 Descargando imagen: ${imageUrl}`);

      // Descargar imagen
      const downloadResult = await FileSystem.downloadAsync(imageUrl, localPath);

      if (downloadResult.status === 200) {
        console.log(`✅ Imagen descargada: ${downloadResult.uri}`);
        return downloadResult.uri;
      } else {
        throw new Error(`Download failed with status: ${downloadResult.status}`);
      }
    } catch (error) {
      console.error('❌ Error downloading image:', imageUrl, error);
      return null;
    }
  }

  /**
   * Obtiene una imagen como base64 para usar en marcadores
   * Equivalente a getMarkerIcon de Flutter
   */
  static async getMarkerIcon(imagePath: string): Promise<string | null> {
    try {
      const fileName = this.extractFileName(imagePath);
      const localPath = `${FileSystem.cacheDirectory}${fileName}`;

      // Verificar que el archivo exista
      const fileInfo = await FileSystem.getInfoAsync(localPath);
      if (!fileInfo.exists) {
        console.warn(`Archivo no encontrado: ${localPath}`);
        return null;
      }

      // Leer archivo como base64
      const base64String = await FileSystem.readAsStringAsync(localPath, {
        encoding: FileSystem.EncodingType.Base64,
      });

      if (!base64String || base64String.length === 0) {
        throw new Error('File is empty');
      }

      // Determinar tipo MIME
      const extension = fileName.toLowerCase().split('.').pop();
      const mimeType = extension === 'png' ? 'image/png' : 'image/jpeg';

      // Crear data URI
      const dataUri = `data:${mimeType};base64,${base64String}`;

      console.log(`🔄 Imagen convertida a base64 (${base64String.length} chars)`);
      return dataUri;
    } catch (error) {
      console.error('❌ Error converting image to base64:', imagePath, error);
      return null;
    }
  }

  /**
   * Precarga múltiples imágenes de dispositivos
   * Similar al bucle de dispositivos en Flutter
   */
  static async preloadDeviceIcons(devices: { icon?: { path?: string } }[]): Promise<void> {
    const uniqueIconPaths = Array.from(
      new Set(
        devices
          .map((device) => device.icon?.path)
          .filter((path): path is string => !!path && path !== 'null' && path !== '-')
      )
    );

    console.log(`🚀 Precargando ${uniqueIconPaths.length} íconos de dispositivos...`);

    const downloadPromises = uniqueIconPaths.map(async (iconPath) => {
      const fullUrl = iconPath.startsWith('http')
        ? iconPath
        : `https://plataforma.talentustechnology.com${iconPath}`;

      return this.fetchAndCacheImage(fullUrl);
    });

    const results = await Promise.allSettled(downloadPromises);

    const successCount = results.filter(
      (result) => result.status === 'fulfilled' && result.value !== null
    ).length;

    console.log(
      `✅ Precarga completada: ${successCount}/${uniqueIconPaths.length} íconos descargados`
    );
  }

  /**
   * Limpia el caché de imágenes
   */
  static async clearImageCache(): Promise<void> {
    try {
      const cacheDirectory = FileSystem.cacheDirectory;
      if (!cacheDirectory) return;

      const files = await FileSystem.readDirectoryAsync(cacheDirectory);
      const imageFiles = files.filter(
        (file) => file.endsWith('.png') || file.endsWith('.jpg') || file.endsWith('.jpeg')
      );

      for (const file of imageFiles) {
        await FileSystem.deleteAsync(`${cacheDirectory}${file}`, { idempotent: true });
      }

      console.log(`🗑️ Cache limpiado: ${imageFiles.length} archivos eliminados`);
    } catch (error) {
      console.error('❌ Error clearing cache:', error);
    }
  }

  /**
   * Obtiene estadísticas del caché
   */
  static async getCacheStats(): Promise<{
    fileCount: number;
    totalSize: number;
  }> {
    try {
      const cacheDirectory = FileSystem.cacheDirectory;
      if (!cacheDirectory) return { fileCount: 0, totalSize: 0 };

      const files = await FileSystem.readDirectoryAsync(cacheDirectory);
      const imageFiles = files.filter(
        (file) => file.endsWith('.png') || file.endsWith('.jpg') || file.endsWith('.jpeg')
      );

      let totalSize = 0;
      for (const file of imageFiles) {
        const fileInfo = await FileSystem.getInfoAsync(`${cacheDirectory}${file}`);
        if (fileInfo.exists && fileInfo.size) {
          totalSize += fileInfo.size;
        }
      }

      return {
        fileCount: imageFiles.length,
        totalSize,
      };
    } catch (error) {
      console.error('❌ Error getting cache stats:', error);
      return { fileCount: 0, totalSize: 0 };
    }
  }
}
