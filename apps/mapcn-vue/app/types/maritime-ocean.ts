import type { Position } from '@deck.gl/core';

export interface OceanGridCell {
  lng: number;
  lat: number;
  sst: number;
}

export interface CurrentSample {
  lng: number;
  lat: number;
  u: number;
  v: number;
  speed: number;
}

export interface TripStreamline {
  shipId: string;
  path: [number, number][];
  timestamps: number[];
}

export interface OceanStats {
  minSst: number;
  maxSst: number;
  meanCurrent: number;
  gridCells: number;
}

/** A temperature label drawn over the sea-surface temperature field. */
export interface OceanLegendLabel {
  position: Position;
  text: string;
}

/** Props of `examples/ocean/ControlPanel.vue`. */
export interface OceanControlPanelProps {
  showSst: boolean;
  showCurrents: boolean;
  sstOpacity: number;
  currentDensity: number;
  currentSpeed: number;
  isPlaying: boolean;
  stats: OceanStats;
}

/** Events of `examples/ocean/ControlPanel.vue`. */
export interface OceanControlPanelEmits {
  'update:showSst': [value: boolean];
  'update:showCurrents': [value: boolean];
  'update:sstOpacity': [value: number];
  'update:currentDensity': [value: number];
  'update:currentSpeed': [value: number];
  play: [];
  pause: [];
  reset: [];
}

/** Props of `examples/ocean/MapContainer.vue`. */
export interface OceanMapContainerProps {
  oceanGrid: OceanGridCell[];
  currentSamples: CurrentSample[];
  streamlineTrips: TripStreamline[];
  showSst: boolean;
  showCurrents: boolean;
  sstOpacity: number;
  loopedTime: number;
}

/** Props of `examples/ocean/Layers.vue`. */
export type OceanLayersProps = OceanMapContainerProps;

/** Props of `examples/ocean/LayerToggles.vue`. */
export interface OceanLayerTogglesProps {
  showSst: boolean;
  showCurrents: boolean;
}

/** Events of `examples/ocean/LayerToggles.vue`. */
export interface OceanLayerTogglesEmits {
  'update:showSst': [value: boolean];
  'update:showCurrents': [value: boolean];
}

/** Props of `examples/ocean/OpacityControls.vue`. */
export interface OceanOpacityControlsProps {
  showSst: boolean;
  showCurrents: boolean;
  sstOpacity: number;
  currentDensity: number;
}

/** Events of `examples/ocean/OpacityControls.vue`. */
export interface OceanOpacityControlsEmits {
  'update:sstOpacity': [value: number];
  'update:currentDensity': [value: number];
}

/** Props of `examples/ocean/PlaybackControls.vue`. */
export interface OceanPlaybackControlsProps {
  isPlaying: boolean;
  currentSpeed: number;
}

/** Events of `examples/ocean/PlaybackControls.vue`. */
export interface OceanPlaybackControlsEmits {
  play: [];
  pause: [];
  reset: [];
  'update:currentSpeed': [value: number];
}

/** Props of `examples/ocean/StatsGrid.vue`. */
export interface OceanStatsGridProps {
  stats: OceanStats;
}

/** Props of `examples/ocean/ThermalLegend.vue`. */
export interface OceanThermalLegendProps {
  showSst: boolean;
}
