export default {
  expo: {
    name: 'talentus-gpswox',
    slug: 'talentus-gpswox',
    newArchEnabled: true,
    version: '1.0.0',
    web: {
      favicon: './assets/favicon.png',
    },
    experiments: {
      tsconfigPaths: true,
    },
    plugins: [
      // [
      //   'expo-dev-client',
      //   {
      //     launchMode: 'most-recent',
      //   },
      // ],
      'expo-router',
      'expo-localization',
      [
        'expo-location',
        {
          locationAlwaysAndWhenInUsePermission: 'Allow $(PRODUCT_NAME) to use your location.',
          locationAlwaysPermission: 'Allow $(PRODUCT_NAME) to use your location.',
          locationWhenInUsePermission: 'Allow $(PRODUCT_NAME) to use your location.',
          isBackgroundLocationEnabled: false,
        },
      ],
    ],
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'automatic',
    scheme: 'talentusgpswox',
    splash: {
      image: './assets/splash.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff',
    },
    assetBundlePatterns: ['**/*'],
    ios: {
      supportsTablet: true,
      config: {
        googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY,
      },
      bundleIdentifier: 'com.talentusgpswox.app',
      infoPlist: {
        NSLocationAlwaysAndWhenInUseUsageDescription: 'Allow $(PRODUCT_NAME) to use your location.',
        NSLocationWhenInUseUsageDescription: 'Allow $(PRODUCT_NAME) to use your location.',
      },
      statusBar: {
        backgroundColor: '#060b34',
        barStyle: 'light-content',
        translucent: false,
      },
    },
    android: {
      edgeToEdgeEnabled: false,
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#ffffff',
      },
      config: {
        googleMaps: {
          apiKey: process.env.GOOGLE_MAPS_API_KEY,
        },
      },
      package: 'com.talentusgpswox.app',
      permissions: ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION'],
      navigationBar: {
        backgroundColor: '#060b34',
      },
      statusBar: {
        backgroundColor: '#060b34',
        barStyle: 'light-content',
        translucent: false,
      },
    },
    extra: {
      router: {},
      eas: {
        projectId: 'e6aad8ad-dd7c-40eb-95df-4f7af69ac95a',
      },
      POLLING_FREQUENCY: process.env.EXPO_PUBLIC_POLLING_FREQUENCY || '5',
      POLLING_BACKGROUND_FREQUENCY: process.env.EXPO_PUBLIC_POLLING_BACKGROUND_FREQUENCY || '30',
      MAP_DEFAULT_ZOOM: process.env.EXPO_PUBLIC_MAP_DEFAULT_ZOOM || '10',
      MAP_MIN_MOVING_SPEED: process.env.EXPO_PUBLIC_MAP_MIN_MOVING_SPEED || '0.5',
    },
  },
};
