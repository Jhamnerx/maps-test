// src/models/Group.ts

import { Device } from './Device';

/**
 * Modelo de grupo que puede o no contener dispositivos
 * En la API devices_groups NO contiene items (solo se listan los grupos).
 * En get_devices un grupo SÍ puede tener items (lista de dispositivos).
 */
export interface Group {
  id: number;
  title?: string;
  value?: string; // En devices_groups_list viene como value
  items?: Device[];
}
