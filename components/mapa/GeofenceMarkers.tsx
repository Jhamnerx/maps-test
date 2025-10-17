import React from 'react';
import { Circle, Polygon } from 'react-native-maps';
import { Geofence } from '../../models/Geofence';

interface GeofenceMarkersProps {
  geofences: Geofence[];
  showGeofences: boolean;
}

export default function GeofenceMarkers({ geofences, showGeofences }: GeofenceMarkersProps) {
  // console.log('GeofenceMarkers:', {
  //   showGeofences,
  //   geofencesCount: geofences.length,
  //   geofences: geofences.map((g) => ({
  //     id: g.id,
  //     name: g.name,
  //     type: g.type,
  //     active: g.active,
  //     coordinates: g.parsedCoordinates?.length || 0,
  //   })),
  // });

  if (!showGeofences || !geofences.length) {
    return null;
  }

  return (
    <>
      {geofences
        .filter((geofence) => {
          const isActive = geofence.active === 1;

          return isActive; // Solo mostrar geocercas activas
        })
        .map((geofence) => {
          const key = `geofence-${geofence.id}`;

          // Renderizar círculo
          if (geofence.type === 'circle' && geofence.parsedCenter && geofence.radius) {
            return (
              <Circle
                key={key}
                center={geofence.parsedCenter}
                radius={Math.max(geofence.radius, 50)} // Mínimo 50 metros para visibilidad
                strokeColor={geofence.strokeColor || geofence.polygon_color}
                strokeWidth={3} // Borde más grueso para mejor visibilidad
                fillColor={geofence.fillColor || `${geofence.polygon_color}40`} // Más opacidad
              />
            );
          }

          // Renderizar polígono
          if (
            geofence.type === 'polygon' &&
            geofence.parsedCoordinates &&
            geofence.parsedCoordinates.length > 0
          ) {
            return (
              <Polygon
                key={key}
                coordinates={geofence.parsedCoordinates}
                strokeColor={geofence.strokeColor || geofence.polygon_color}
                strokeWidth={3} // Borde más grueso para mejor visibilidad
                fillColor={geofence.fillColor || `${geofence.polygon_color}40`} // Más opacidad
              />
            );
          }

          console.warn(
            `⚠️ [GeofenceMarkers] No se pudo renderizar geocerca ${geofence.name}: tipo ${geofence.type} no válido o datos faltantes`
          );
          return null;
        })}
    </>
  );
}
