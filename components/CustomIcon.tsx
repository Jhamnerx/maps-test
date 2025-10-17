import React from 'react';
import { Text, Platform } from 'react-native';
import { useFonts } from 'expo-font';

interface CustomIconProps {
  name: string;
  size: number;
  color: string;
}

// Mapeo de iconos basado en el CSS proporcionado
const iconMap: { [key: string]: string } = {
  'show-names': '\ue900',
  'object-arrow-border': '\ue93b',
  'object-arrow': '\ue93d',
  'arrow-left': '\ue926',
  'arrow-right': '\ue944',
  'arrow-up': '\ue954',
  'arrow-down': '\ue910',
  'arrow-up-down': '\ue955',
  'arrow-left-right': '\ue927',
  'arrow-arr-right-btn': '\ue902',
  plus: '\ue901',
  minus: '\ue92e',
  zoom: '\ue92d',
  check: '\ue90b',
  x: '\ue95b',
  download: '\ue911',
  upload: '\ue956',
  gear: '\ue912',
  search: '\ue949',
  watch: '\ue95a',
  warning: '\ue959',
  location: '\ue929',
  camera: '\ue90a',
  street: '\ue94f',
  reports: '\ue943',
  filter: '\ue914',
  graph: '\ue921',
  follow: '\ue915',
  traffic: '\ue92c',
  save: '\ue948',
  tool: '\ue937',
  ruler: '\ue946',
  'ruler-o': '\ue947',
  'gear-o': '\ue936',
  sensor: '\ue930',
  signal: '\ue918',
  house: '\ue94b',
  point: '\ue94d',
  logs: '\ue932',
  'options-h': '\ue93a',
  'options-v': '\ue941',
  'stylize-1': '\ue950',
  'stylize-2': '\ue951',
  details: '\ue90e',
  account: '\ue939',
  user: '\ue938',
  'user-add': '\ue957',
  'user-settings': '\ue958',
  'object-o': '\ue92a',
  object: '\ue934',
  'object-add': '\ue93e',
  'object-import': '\ue960',
  'show-names2': '\ue94c',
  'show-trail': '\ue903',
  fitbounds: '\ue935', // ← Este es el que necesitas para geocercas
  grouping: '\ue93c',
  poi: '\ue933',
  'poi-import': '\ue917',
  'add-event': '\ue904',
  event: '\ue931',
  'event-add': '\ue905',
  geofence: '\ue92b',
  'geofence-import': '\ue925',
  parking: '\ue940',
  'time-today': '\ue91f',
  'time-hour': '\ue922',
  'time-yesterday': '\ue923',
  'gsm-0': '\ue919',
  'gsm-1': '\ue91a',
  'gsm-2': '\ue91b',
  'gsm-3': '\ue91c',
  'gsm-4': '\ue91d',
  'gsm-5': '\ue91e',
  'battery-0': '\ue906',
  'battery-1': '\ue907',
  'battery-2': '\ue908',
  'battery-3': '\ue909',
  'battery-4': '\ue90c',
  'battery-5': '\ue90d',
  engine: '\ue913',
  ignition: '\ue924',
  fuel: '\ue916',
  odometer: '\ue93f',
  battery: '\ue90f',
  rpm: '\ue945',
  speed: '\ue94e',
  tachometer: '\ue952',
  temp: '\ue953',
  doors: '\ue920',
  cpu: '\ue928',
  db: '\ue92f',
  ram: '\ue942',
  connected: '\ue94a',
  disconnected: '\ue95c',
  sos: '\ue95d',
  zonein: '\ue95e',
  zoneout: '\ue95f',
  logical: '\ue961',
  'engine-hours': '\ue962',
  seatbelt: '\ue963',
  textual: '\ue964',
  load: '\ue965',
};

export default function CustomIcon({ name, size, color }: CustomIconProps) {
  const [fontsLoaded] = useFonts({
    icomoon: require('../assets/fonts/icomoon.ttf'),
  });

  if (!fontsLoaded) {
    return null;
  }

  const iconCode = iconMap[name];

  if (!iconCode) {
    console.warn(`Icon "${name}" not found in icomoon font`);
    return null;
  }

  return (
    <Text
      style={{
        fontFamily: 'icomoon',
        fontSize: size,
        color: color,
        lineHeight: size,
        textAlign: 'center',
        includeFontPadding: false,
        textAlignVertical: 'center',
        ...Platform.select({
          android: {
            textAlignVertical: 'center',
          },
        }),
      }}>
      {iconCode}
    </Text>
  );
}
