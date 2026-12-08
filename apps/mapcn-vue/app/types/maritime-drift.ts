export type DriftMode = 'sar' | 'spill';

/** Single particle at one timestep */
export interface ParticlePosition {
  lng: number;
  lat: number;
}

/** Full path + final position for one Monte-Carlo particle */
export interface ParticleDatum {
  id: number;
  path: [number, number][];
  finalLng: number;
  finalLat: number;
}

/** Wind or current vector arrow */
export interface VectorDatum {
  position: [number, number];
  angleDeg: number;
  magnitude: number;
  label: string;
}

export interface DriftParams {
  mode: DriftMode;
  particleCount: number;
  currentSpeedKn: number;
  currentBearingDeg: number;
  windSpeedKn: number;
  windBearingDeg: number;
  durationHours: number;
}

export interface DriftStats {
  particleCount: number;
  searchAreaKm2: number;
  driftDistanceKm: number;
  elapsedHours: number;
}

export interface ParticlePositionDatum {
  lng: number;
  lat: number;
  id: number;
}

export interface TripDatum {
  id: number;
  path: [number, number][];
  timestamps: number[];
}

export interface ProbabilityHullDatum {
  polygon: [number, number][];
}

/** Props of `examples/drift/MapContainer.vue`. */
export interface DriftMapContainerProps {
  particlePositionData: ParticlePositionDatum[];
  tripData: TripDatum[];
  probabilityHull: ProbabilityHullDatum;
  vectorData: VectorDatum[];
  datumLng: number;
  datumLat: number;
  mode: DriftMode;
  currentTime: number;
  showHeatmap: boolean;
}

/** Props of `examples/drift/Layers.vue`. */
export interface DriftLayersProps {
  particlePositionData: ParticlePositionDatum[];
  tripData: TripDatum[];
  probabilityHull: ProbabilityHullDatum;
  vectorData: VectorDatum[];
  datumLng: number;
  datumLat: number;
  mode: DriftMode;
  currentTime: number;
  showHeatmap: boolean;
}

/** Props of `examples/drift/ControlPanel.vue`. */
export interface DriftControlPanelProps {
  mode: DriftMode;
  particleCount: number;
  currentSpeedKn: number;
  currentBearingDeg: number;
  windSpeedKn: number;
  windBearingDeg: number;
  durationHours: number;
  showHeatmap: boolean;
  isPlaying: boolean;
  stats: DriftStats;
}

/** Events of `examples/drift/ControlPanel.vue`. */
export interface DriftControlPanelEmits {
  'update:mode': [mode: DriftMode];
  'update:particleCount': [count: number];
  'update:currentSpeedKn': [speed: number];
  'update:currentBearingDeg': [bearing: number];
  'update:windSpeedKn': [speed: number];
  'update:windBearingDeg': [bearing: number];
  'update:durationHours': [hours: number];
  'update:showHeatmap': [show: boolean];
  play: [];
  pause: [];
  reset: [];
}
/** Props of `examples/drift/ScenarioToggle.vue`. */
export interface DriftScenarioToggleProps {
  mode: DriftMode;
}

/** Events of `examples/drift/ScenarioToggle.vue`. */
export interface DriftScenarioToggleEmits {
  'update:mode': [mode: DriftMode];
}

/** Props of `examples/drift/PanelSlider.vue`. */
export interface DriftPanelSliderProps {
  id: string;
  label: string;
  modelValue: number;
  min: number;
  max: number;
  step: number;
  ariaLabel: string;
  decimals?: number;
  suffix?: string;
}

/** Events of `examples/drift/PanelSlider.vue`. */
export interface DriftPanelSliderEmits {
  update: [value: number];
}

/** Props of `examples/drift/BearingRow.vue`. */
export interface DriftBearingRowProps {
  id: string;
  label: string;
  value: number;
  activeClass: string;
}

/** Events of `examples/drift/BearingRow.vue`. */
export interface DriftBearingRowEmits {
  update: [value: number];
}

/** Props of `examples/drift/PlaybackControls.vue`. */
export interface DriftPlaybackControlsProps {
  isPlaying: boolean;
  showHeatmap: boolean;
}

/** Events of `examples/drift/PlaybackControls.vue`. */
export interface DriftPlaybackControlsEmits {
  reset: [];
  play: [];
  pause: [];
  'update:showHeatmap': [show: boolean];
}

/** Props of `examples/drift/Legend.vue`. */
export interface DriftLegendProps {
  mode: DriftMode;
}

/** Props of `examples/drift/StatsCard.vue`. */
export interface DriftStatsCardProps {
  stats: DriftStats;
}
