// Índice de imágenes de sensores con mapeo automático
export default {
  // Sensores básicos
  acc: require('./acc-on.png'),
  'acc-off': require('./acc-off.png'),
  'acc-on': require('./acc-on.png'),
  anonymizer: require('./anonymizer.png'),
  battery: require('./battery.png'),
  'battery-level': require('./battery-level.png'),
  'battery-volt': require('./battery-volt.png'),
  battery_external: require('./battery_external.png'),
  blocked: require('./blocked.png'),
  counter: require('./counter.png'),
  datetime: require('./datetime.png'),
  default: require('./default.png'),
  distance: require('./distance.png'),
  door: require('./door-on.png'),
  'door-off': require('./door-off.png'),
  'door-on': require('./door-on.png'),
  driver: require('./driver.png'),
  drive_business: require('./drive_business.png'),
  drive_private: require('./drive_private.png'),
  engine: require('./engine-on.png'),
  'engine-off': require('./engine-off.png'),
  'engine-on': require('./engine-on.png'),
  engine_hours: require('./engine_hours.png'),
  fuel: require('./fuel.png'),
  'fuel-level': require('./fuel-level.png'),
  fuel_consumption: require('./fuel_consumption.png'),
  fuel_tank: require('./fuel_tank.png'),
  gsm: require('./gsm.png'),
  harsh_acceleration: require('./harsh_acceleration.png'),
  harsh_breaking: require('./harsh_breaking.png'),
  harsh_turning: require('./harsh_turning.png'),
  'ignition-off': require('./ignition-off.png'),
  'ignition-on': require('./ignition-on.png'),
  load: require('./load.png'),
  logical: require('./logical.png'),
  motion: require('./motion.png'),
  numerical: require('./numerical.png'),
  odometer: require('./odometer.png'),
  plugged: require('./plugged.png'),
  rfid: require('./rfid.png'),
  'route-color-1': require('./route-color-1.png'),
  'route-color-2': require('./route-color-2.png'),
  'route-color-3': require('./route-color-3.png'),
  satellites: require('./satellites.png'),
  seatbelt: require('./seatbelt-on.png'),
  'seatbelt-off': require('./seatbelt-off.png'),
  'seatbelt-on': require('./seatbelt-on.png'),
  speed: require('./speed.png'),
  speed_ecm: require('./speed_ecm.png'),
  tachometer: require('./tachometer.png'),
  temperature: require('./temperature.png'),
  textual: require('./textual.png'),
  tier: require('./tier.png'),
  'total-distance': require('./total-distance.png'),
  vin: require('./vin.png'),
};

/**
 * Función para obtener la imagen del sensor basándose en tipo, valor y tag_name
 * @param {string} type - Tipo del sensor
 * @param {any} val - Valor del sensor (puede ser booleano)
 * @param {string} tag_name - Nombre del tag del sensor (opcional, pero tiene prioridad)
 * @returns {any} Imagen del sensor correspondiente
 */
export const getSensorImage = (type, val, tag_name) => {
  // PRIORIDAD 1: Si existe tag_name, usarlo en lugar del type
  const sensorKey = tag_name || type;

  // PRIORIDAD 2: Si existe una imagen específica para el tag_name, usarla directamente
  if (tag_name && sensorImages[tag_name]) {
    return sensorImages[tag_name];
  }

  // PRIORIDAD 3: Manejar sensores booleanos con estados específicos
  if (typeof val === 'boolean') {
    const stateType = `${sensorKey}-${val ? 'on' : 'off'}`;

    // Buscar imagen específica para el estado
    if (sensorImages[stateType]) {
      return sensorImages[stateType];
    }

    // Fallback para sensores booleanos comunes
    switch (sensorKey) {
      case 'engine':
      case 'ignition':
        return val ? sensorImages['engine-on'] : sensorImages['engine-off'];
      case 'acc':
        return val ? sensorImages['acc-on'] : sensorImages['acc-off'];
      case 'door':
        return val ? sensorImages['door-on'] : sensorImages['door-off'];
      case 'seatbelt':
        return val ? sensorImages['seatbelt-on'] : sensorImages['seatbelt-off'];
      case 'motion':
        // Motion puede usar la imagen motion.png directamente
        return sensorImages['motion'];
      default:
        // Para otros sensores booleanos, usar la imagen base
        return sensorImages[sensorKey] || sensorImages[type] || sensorImages.default;
    }
  }

  // PRIORIDAD 4: Para sensores no booleanos, usar el sensorKey (tag_name o type)
  return sensorImages[sensorKey] || sensorImages[type] || sensorImages.default;
};

// Exportar el objeto de imágenes también
const sensorImages = {
  // Sensores básicos
  acc: require('./acc-on.png'),
  'acc-off': require('./acc-off.png'),
  'acc-on': require('./acc-on.png'),
  anonymizer: require('./anonymizer.png'),
  battery: require('./battery.png'),
  'battery-level': require('./battery-level.png'),
  'battery-volt': require('./battery-volt.png'),
  battery_external: require('./battery_external.png'),
  blocked: require('./blocked.png'),
  counter: require('./counter.png'),
  datetime: require('./datetime.png'),
  default: require('./default.png'),
  distance: require('./distance.png'),
  door: require('./door-on.png'),
  'door-off': require('./door-off.png'),
  'door-on': require('./door-on.png'),
  driver: require('./driver.png'),
  drive_business: require('./drive_business.png'),
  drive_private: require('./drive_private.png'),
  engine: require('./engine-on.png'),
  'engine-off': require('./engine-off.png'),
  'engine-on': require('./engine-on.png'),
  engine_hours: require('./engine_hours.png'),
  fuel: require('./fuel.png'),
  'fuel-level': require('./fuel-level.png'),
  fuel_consumption: require('./fuel_consumption.png'),
  fuel_tank: require('./fuel_tank.png'),
  gsm: require('./gsm.png'),
  harsh_acceleration: require('./harsh_acceleration.png'),
  harsh_breaking: require('./harsh_breaking.png'),
  harsh_turning: require('./harsh_turning.png'),
  'ignition-off': require('./ignition-off.png'),
  'ignition-on': require('./ignition-on.png'),
  load: require('./load.png'),
  logical: require('./logical.png'),
  motion: require('./motion.png'),
  numerical: require('./numerical.png'),
  odometer: require('./odometer.png'),
  plugged: require('./plugged.png'),
  rfid: require('./rfid.png'),
  'route-color-1': require('./route-color-1.png'),
  'route-color-2': require('./route-color-2.png'),
  'route-color-3': require('./route-color-3.png'),
  satellites: require('./satellites.png'),
  seatbelt: require('./seatbelt-on.png'),
  'seatbelt-off': require('./seatbelt-off.png'),
  'seatbelt-on': require('./seatbelt-on.png'),
  speed: require('./speed.png'),
  speed_ecm: require('./speed_ecm.png'),
  tachometer: require('./tachometer.png'),
  temperature: require('./temperature.png'),
  textual: require('./textual.png'),
  tier: require('./tier.png'),
  'total-distance': require('./total-distance.png'),
  vin: require('./vin.png'),
};
