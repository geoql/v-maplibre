import type { Map as MaplibreMap } from 'maplibre-gl';

export type UnitType = 'drone' | 'ugv';
export type UnitStatus = 'active' | 'idle' | 'rtb' | 'alert';

export interface C2Unit {
  id: string;
  callsign: string;
  type: UnitType;
  status: UnitStatus;
  color: [number, number, number];
}

export interface C2UnitTelemetry {
  altitude: number;
  speed: number;
  battery: number;
  heading: number;
}

export interface C2UnitPosition {
  lng: number;
  lat: number;
  bearing: number;
}

export interface C2PatrolPath {
  unitId: string;
  path: [number, number][];
  timestamps: number[];
}

export interface C2Waypoint {
  id: string;
  position: [number, number];
  label: string;
  unitId: string;
}

export interface C2UnitState {
  unit: C2Unit;
  position: C2UnitPosition;
  telemetry: C2UnitTelemetry;
}

export interface C2PositionDatum {
  lng: number;
  lat: number;
  unitId: string;
  selected: boolean;
}

export interface C2LabelDatum {
  position: [number, number];
  text: string;
}

export type GeofenceDrawMode = 'polygon' | 'select' | 'static';

export interface GeofenceZone {
  id: string;
  polygon: [number, number][];
}

export interface GeofenceBreach {
  unitId: string;
  callsign: string;
  timestamp: number;
}

/** Props of `examples/drone-c2/ControlPanel.vue`. */
export interface DroneC2ControlPanelProps {
  units: C2Unit[];
  isPlaying: boolean;
  speed: number;
  selectedUnitId: string | null;
}

/** Events of `examples/drone-c2/ControlPanel.vue`. */
export interface DroneC2ControlPanelEmits {
  play: [];
  pause: [];
  reset: [];
  setSpeed: [speed: number];
  selectUnit: [unitId: string];
}

/** Props of `examples/drone-c2/GeofenceToolbar.vue`. */
export interface DroneC2GeofenceToolbarProps {
  drawMode: GeofenceDrawMode;
  breachCount: number;
}

/** Events of `examples/drone-c2/GeofenceToolbar.vue`. */
export interface DroneC2GeofenceToolbarEmits {
  setMode: [mode: GeofenceDrawMode];
  clear: [];
}

/** Props of `examples/drone-c2/Layers.vue`. */
export interface DroneC2LayersProps {
  units: C2Unit[];
  patrolPaths: C2PatrolPath[];
  positions: Record<string, C2UnitPosition>;
  waypoints: C2Waypoint[];
  loopedTime: number;
  selectedUnitId: string | null;
}

/** Props of `examples/drone-c2/MapContainer.vue`. */
export interface DroneC2MapContainerProps {
  units: C2Unit[];
  patrolPaths: C2PatrolPath[];
  positions: Record<string, C2UnitPosition>;
  waypoints: C2Waypoint[];
  loopedTime: number;
  selectedUnitId: string | null;
  isPlaying: boolean;
}

/** Events of `examples/drone-c2/MapContainer.vue`. */
export interface DroneC2MapContainerEmits {
  mapLoaded: [map: MaplibreMap];
}

/** Props of `examples/drone-c2/TelemetryPanel.vue`. */
export interface DroneC2TelemetryPanelProps {
  unit: C2Unit;
  telemetry: C2UnitTelemetry;
}

/** Props of `examples/drone-c2/MapOverlays.vue`. */
export interface DroneC2MapOverlaysProps {
  breaches: GeofenceBreach[];
  selectedUnit: C2Unit | null;
  selectedTelemetry: C2UnitTelemetry | null;
}
/** Props of `examples/drone-c2/UnitsList.vue`. */
export interface DroneC2UnitsListProps {
  units: C2Unit[];
  selectedUnitId: string | null;
}

/** Events of `examples/drone-c2/UnitsList.vue`. */
export interface DroneC2UnitsListEmits {
  selectUnit: [unitId: string];
}
