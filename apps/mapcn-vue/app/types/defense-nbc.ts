export type HazardType = 'nuclear' | 'biological' | 'chemical';

export type DangerLevel = 'lethal' | 'danger' | 'caution';

export interface HazardSource {
  position: [number, number];
  type: HazardType;
  placedAt: number;
}

export interface PlumeZone {
  level: DangerLevel;
  polygon: [number, number][];
  color: [number, number, number, number];
  label: string;
}

export interface WindConfig {
  direction: number;
  speed: number;
}

export interface NbcStats {
  affectedAreaKm2: number;
  windDirection: number;
  windSpeed: number;
  elapsedSeconds: number;
  activeZones: number;
}

export interface PlumeZoneDatum {
  polygon: [number, number][];
  color: [number, number, number, number];
}

export interface PlumeLabelDatum {
  position: [number, number];
  text: string;
}

export interface SourcePointDatum {
  position: [number, number];
  color: [number, number, number];
}

/** Props of `examples/nbc-plume/MapContainer.vue`. */
export interface NbcPlumeMapContainerProps {
  source: HazardSource | null;
  plumeZones: PlumeZone[];
}

/** Events of `examples/nbc-plume/MapContainer.vue`. */
export interface NbcPlumeMapContainerEmits {
  mapClick: [position: [number, number]];
}

/** Props of `examples/nbc-plume/Layers.vue`. */
export interface NbcPlumeLayersProps {
  source: HazardSource | null;
  plumeZones: PlumeZone[];
}

/** Props of `examples/nbc-plume/ControlPanel.vue`. */
export interface NbcPlumeControlPanelProps {
  windDirection: number;
  windSpeed: number;
  stats: NbcStats;
  isSimulating: boolean;
  hasSource: boolean;
  hazardType: HazardType;
  expansion: number;
}

/** Events of `examples/nbc-plume/ControlPanel.vue`. */
export interface NbcPlumeControlPanelEmits {
  'update:windDirection': [value: number];
  'update:windSpeed': [value: number];
  'update:hazardType': [value: HazardType];
  reset: [];
}
/** Props of `examples/nbc-plume/HazardPicker.vue`. */
export interface NbcHazardPickerProps {
  hazardType: HazardType;
}

/** Events of `examples/nbc-plume/HazardPicker.vue`. */
export interface NbcHazardPickerEmits {
  'update:hazardType': [value: HazardType];
}

/** Props of `examples/nbc-plume/WindControls.vue`. */
export interface NbcWindControlsProps {
  windDirection: number;
  windSpeed: number;
}

/** Events of `examples/nbc-plume/WindControls.vue`. */
export interface NbcWindControlsEmits {
  'update:windDirection': [value: number];
  'update:windSpeed': [value: number];
}

/** Props of `examples/nbc-plume/SimulationStats.vue`. */
export interface NbcSimulationStatsProps {
  hasSource: boolean;
  expansion: number;
  stats: NbcStats;
}
