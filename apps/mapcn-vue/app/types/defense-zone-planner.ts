import type { Map as MaplibreMap } from 'maplibre-gl';

export type ZoneType = 'minefield' | 'restricted' | 'hazard';
export type DrawMode = 'polygon' | 'rectangle' | 'select' | 'static';

export interface DangerZone {
  id: string;
  type: ZoneType;
  label: string;
  polygon: [number, number][];
  areaKm2: number;
  color: [number, number, number, number];
}

export interface SafeCorridor {
  id: string;
  path: [number, number][];
  width: number; // meters
}

export interface ZonePolygonDatum {
  polygon: [number, number][];
  color: [number, number, number, number];
  outlineColor: [number, number, number];
}

export interface ZoneLabelDatum {
  position: [number, number];
  text: string;
}

export interface ZoneCenterDatum {
  position: [number, number];
  color: [number, number, number];
}

/** One row of the zone-type picker. */
export interface ZoneTypeOption {
  value: ZoneType;
  label: string;
  dotClass: string;
}

/** Props of `examples/zone-planner/ControlPanel.vue`. */
export interface ZonePlannerControlPanelProps {
  zones: DangerZone[];
  drawMode: DrawMode;
  activeZoneType: ZoneType;
}

/** Events of `examples/zone-planner/ControlPanel.vue`. */
export interface ZonePlannerControlPanelEmits {
  setMode: [mode: DrawMode];
  setZoneType: [type: ZoneType];
  removeZone: [id: string];
  clearAll: [];
}

/** Props of `examples/zone-planner/MapContainer.vue`. */
export interface ZonePlannerMapContainerProps {
  zones: DangerZone[];
}

/** Events of `examples/zone-planner/MapContainer.vue`. */
export interface ZonePlannerMapContainerEmits {
  mapLoaded: [map: MaplibreMap];
}

/** Props of `examples/zone-planner/Layers.vue`. */
export interface ZonePlannerLayersProps {
  zones: DangerZone[];
}
/** Props of `examples/zone-planner/DrawModePicker.vue`. */
export interface ZonePlannerDrawModePickerProps {
  drawMode: DrawMode;
}

/** Events of `examples/zone-planner/DrawModePicker.vue`. */
export interface ZonePlannerDrawModePickerEmits {
  setMode: [mode: DrawMode];
}

/** Props of `examples/zone-planner/ZoneTypePicker.vue`. */
export interface ZonePlannerZoneTypePickerProps {
  options: ZoneTypeOption[];
  activeZoneType: ZoneType;
}

/** Events of `examples/zone-planner/ZoneTypePicker.vue`. */
export interface ZonePlannerZoneTypePickerEmits {
  setZoneType: [type: ZoneType];
}
