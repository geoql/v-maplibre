export type CargoType = 'ammo' | 'fuel' | 'medical';
export type ConvoyStatus = 'en-route' | 'arrived' | 'delayed';
export type CheckpointStatus = 'cleared' | 'next' | 'pending';

export interface ConvoyUnit {
  id: string;
  callsign: string;
  cargoType: CargoType;
  vehicleCount: number;
  status: ConvoyStatus;
  color: [number, number, number];
}

export interface ConvoyCheckpoint {
  id: string;
  convoyId: string;
  label: string;
  position: [number, number];
  status: CheckpointStatus;
}

export interface ConvoyRoute {
  convoyId: string;
  path: [number, number][];
  timestamps: number[];
}

export interface ConvoyPositionDatum {
  lng: number;
  lat: number;
  convoyId: string;
  selected: boolean;
}

export interface ConvoyLabelDatum {
  position: [number, number];
  text: string;
}

export interface CheckpointDatum {
  position: [number, number];
  status: CheckpointStatus;
  label: string;
}

export interface ConvoyDetails {
  unit: ConvoyUnit;
  eta: string;
  nextCheckpoint: string;
  distanceRemaining: number;
  progress: number;
}

export interface ConvoyRouteResponse {
  convoyId: string;
  path: [number, number][];
  timestamps: number[];
  distanceKm: number;
  durationSeconds: number;
  checkpoints: {
    label: string;
    position: [number, number];
    pathIndex: number;
  }[];
}

/** A convoy position on the map, without its convoy id. */
export interface ConvoyPosition {
  lng: number;
  lat: number;
}

/** Props of `examples/convoy/ControlPanel.vue`. */
export interface ConvoyControlPanelProps {
  convoys: ConvoyUnit[];
  isPlaying: boolean;
  speed: number;
  selectedConvoyId: string | null;
}

/** Events of `examples/convoy/ControlPanel.vue`. */
export interface ConvoyControlPanelEmits {
  play: [];
  pause: [];
  reset: [];
  setSpeed: [speed: number];
  selectConvoy: [convoyId: string];
}

/** Props of `examples/convoy/StatusPanel.vue`. */
export interface ConvoyStatusPanelProps {
  details: ConvoyDetails;
}

/** Props of `examples/convoy/MapContainer.vue`. */
export interface ConvoyMapContainerProps {
  convoys: ConvoyUnit[];
  routes: ConvoyRoute[];
  positions: Record<string, ConvoyPosition>;
  activeCheckpoints: ConvoyCheckpoint[];
  loopedTime: number;
  selectedConvoyId: string | null;
}

/** Props of `examples/convoy/Layers.vue`. */
export type ConvoyLayersProps = ConvoyMapContainerProps;

/** Props of `examples/convoy/UnitList.vue`. */
export interface ConvoyUnitListProps {
  convoys: ConvoyUnit[];
  selectedConvoyId: string | null;
}

/** Events of `examples/convoy/UnitList.vue`. */
export interface ConvoyUnitListEmits {
  selectConvoy: [convoyId: string];
}

/** Props of `examples/convoy/PlaybackControls.vue`. */
export interface ConvoyPlaybackControlsProps {
  isPlaying: boolean;
  speed: number;
}

/** Events of `examples/convoy/PlaybackControls.vue`. */
export interface ConvoyPlaybackControlsEmits {
  play: [];
  pause: [];
  reset: [];
  setSpeed: [speed: number];
}
