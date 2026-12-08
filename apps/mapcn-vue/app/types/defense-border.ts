export type CameraStatus = 'online' | 'offline' | 'alert';
export type PatrolStatus = 'patrolling' | 'halted' | 'returning';
export type ZoneAlertLevel = 'high' | 'medium' | 'low';
export type BorderLayerName = 'cameras' | 'patrols' | 'zones' | 'border';

export interface BorderCamera {
  id: string;
  label: string;
  position: [number, number];
  bearing: number;
  status: CameraStatus;
  coverageCone: [number, number][];
}

export interface BorderPatrolRoute {
  id: string;
  name: string;
  status: PatrolStatus;
  color: [number, number, number];
  path: [number, number][];
  timestamps: number[];
}

export interface BorderPatrolPosition {
  lng: number;
  lat: number;
  bearing: number;
  routeId: string;
}

export interface IntrusionZone {
  id: string;
  name: string;
  alertLevel: ZoneAlertLevel;
  polygon: [number, number][];
}

export interface BorderSegment {
  id: string;
  path: [number, number][];
}

export interface CameraDatum {
  lng: number;
  lat: number;
  cameraId: string;
  status: CameraStatus;
}

export interface PatrolVehicleDatum {
  lng: number;
  lat: number;
  routeId: string;
}

export interface ZoneDatum {
  polygon: [number, number][];
  alertLevel: ZoneAlertLevel;
  name: string;
}

/** One row of the layer toggle list. */
export interface BorderLayerItem {
  key: BorderLayerName;
  label: string;
  icon: string;
}

/** Props of `examples/border-surveillance/ControlPanel.vue`. */
export interface BorderSurveillanceControlPanelProps {
  visibleLayers: Set<BorderLayerName>;
  isPlaying: boolean;
  speed: number;
  intrusionZones: IntrusionZone[];
  cameraCount: number;
}

/** Events of `examples/border-surveillance/ControlPanel.vue`. */
export interface BorderSurveillanceControlPanelEmits {
  toggleLayer: [layer: BorderLayerName];
  play: [];
  pause: [];
  setSpeed: [speed: number];
}

/** Props of `examples/border-surveillance/MapContainer.vue`. */
export interface BorderSurveillanceMapContainerProps {
  borderLine: [number, number][];
  cameras: BorderCamera[];
  patrols: BorderPatrolRoute[];
  positions: Record<string, BorderPatrolPosition>;
  intrusionZones: IntrusionZone[];
  visibleLayers: Set<BorderLayerName>;
  loopedTime: number;
  isPlaying: boolean;
}

/** Props of `examples/border-surveillance/Layers.vue`. */
export type BorderSurveillanceLayersProps = Omit<
  BorderSurveillanceMapContainerProps,
  'isPlaying'
>;

/** Props of `examples/border-surveillance/AlertBanner.vue`. */
export interface BorderSurveillanceAlertBannerProps {
  activeAlerts: number;
}

/** Props of `examples/border-surveillance/LayerList.vue`. */
export interface BorderSurveillanceLayerListProps {
  visibleLayers: Set<BorderLayerName>;
  cameraCount: number;
}

/** Events of `examples/border-surveillance/LayerList.vue`. */
export interface BorderSurveillanceLayerListEmits {
  toggleLayer: [layer: BorderLayerName];
}

/** Props of `examples/border-surveillance/PatrolControls.vue`. */
export interface BorderSurveillancePatrolControlsProps {
  isPlaying: boolean;
  speed: number;
}

/** Events of `examples/border-surveillance/PatrolControls.vue`. */
export interface BorderSurveillancePatrolControlsEmits {
  play: [];
  pause: [];
  setSpeed: [speed: number];
}
