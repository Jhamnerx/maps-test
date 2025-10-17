# Talentus GPS Mobile App - Copilot Instructions

## Architecture Overview

This is a **simplified React Native Expo app** (v54) focused on GPS vehicle tracking with **Expo Router** and **NativeWind/TailwindCSS**. The app has been streamlined to focus primarily on the map interface with basic authentication.

### Key Technologies

- **Expo Router**: File-based navigation (`app/` directory structure)
- **React Native Maps**: Google Maps integration with device markers
- **Socket.IO v2**: Real-time vehicle updates and notifications
- **NativeWind**: TailwindCSS for React Native styling
- **AsyncStorage**: Session persistence and local data caching

## Simplified Architecture

### Navigation Structure (Simplified)

```
app/
├── _layout.tsx          # Root layout with DevicesProvider
├── index.tsx           # Auth check + redirect to mapa
├── auth/               # Login/authentication (for API hash)
└── mapa/               # Main map interface (primary screen)
```

### Core Patterns

**Device State Management**:

```typescript
// Screen uses global context with polling
const { devices, metrics } = useDevicesWithPolling('mapa', true);
```

**Map Implementation**:

```typescript
<MapView provider={PROVIDER_GOOGLE}>
  {devices.map(device => (
    <DeviceMarker key={`marker-${device.id}`} device={device} />
  ))}
</MapView>
```

### Real-time Updates

- **DevicesContext**: Global state management
- **usePolling**: Optimized polling with `mergeDevicesDirectly()`
- **Socket.IO**: Real-time events and notifications

## Essential Files Structure

### Core Services (Keep These)

- `apiClient.ts` - Base HTTP client with auth hash
- `authService.ts` - Login functionality
- `deviceService.ts` - Device data management
- `geofenceService.ts` - Geofence handling
- `pollingService.ts` - Real-time updates
- `socket/` - WebSocket management

### Core Models (Keep These)

- `Device.ts` - Device interfaces and types
- `Geofence.ts` - Geofence models
- `Sensor.ts` - Device sensor data
- `Service.ts` - Device service data
- `Polling.ts` - Polling interfaces
- `Group.ts` - Device grouping

### Core Hooks (Keep These)

- `useDevices.ts` - Main device state hook
- `usePolling.ts` - Real-time polling
- `useGeofences.ts` - Geofence management
- `useDeviceIcon.ts` - Device icon handling
- `useSocket.ts` - Socket.IO integration

### Core Components (Keep These)

- `mapa/` - All map-related components
- `modal/` - Map controls (MapSidebar, MapTypeSelector)
- `tracking/` - Device tracking UI
- `geofences/` - Geofence components
- `devices/` - Device-related components

## Development Workflow

### Commands

```bash
# Development
npm start                 # Expo development server
npm run android          # Android build/run
npm run ios             # iOS build/run

# Code Quality
npm run lint            # ESLint + Prettier check
npm run format          # Auto-fix code style
```

### Environment Configuration

- Server URLs: `config/index.ts` - `defaultServer` and `servers[]`
- Polling: `EXPO_PUBLIC_POLLING_FREQUENCY` (default: 5s)
- Maps: `GOOGLE_MAPS_API_KEY` in `app.config.js`

## Critical Implementation Details

### Device Coordinates Validation

```typescript
// Always filter invalid coordinates before rendering
const validDevices = devices.filter(
  (device) => device.lat && device.lng && device.lat !== 0 && device.lng !== 0
);
```

### Polling Optimization

- Use `mergeDevicesDirectly()` for instant UI updates
- `get_devices_latest` for incremental updates
- `get_devices` for full reload
- Screen-based polling lifecycle management

### Authentication Flow

- Login screen obtains `user_api_hash`
- Stored in AsyncStorage
- Auto-added to all API requests via interceptor
- Direct redirect to map after auth check

## Common Gotchas

1. **Map Performance**: Use stable keys: `key={marker-${device.id}}`
2. **Coordinates**: Always validate device.lat/lng before rendering
3. **Polling**: Enable only for active screens to preserve battery
4. **Socket.IO v2**: Handle reconnection explicitly
5. **NativeWind**: Use `className` not `style`

## App Flow

1. **App Start** → `app/index.tsx` checks auth
2. **If authenticated** → Direct to `/mapa`
3. **If not authenticated** → Redirect to `/auth/login`
4. **After login** → Get API hash → Redirect to `/mapa`
5. **Map Screen** → Main interface with device tracking

The app is now focused on the core GPS tracking functionality with minimal navigation complexity.
