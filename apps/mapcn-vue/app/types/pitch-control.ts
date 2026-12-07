import type {
  Map as MaplibreMap,
  MapOptions,
  SkySpecification,
} from 'maplibre-gl';

/** Props of `examples/pitch-control/MapContainer.vue`. */
export interface PitchControlMapContainerProps {
  mapOptions: MapOptions;
  mapKey: string;
  sky: SkySpecification;
}

/** Events of `examples/pitch-control/MapContainer.vue`. */
export interface PitchControlMapContainerEmits {
  loaded: [map: MaplibreMap];
}

/** Props of `examples/pitch-control/ControlsPanel.vue`. */
export interface PitchControlControlsPanelProps {
  pitch: number;
  bearing: number;
  zoom: number;
}

/** Events of `examples/pitch-control/ControlsPanel.vue`. */
export interface PitchControlControlsPanelEmits {
  reset: [];
  view3d: [];
  birdsEye: [];
  pitchChange: [value: number[] | undefined];
  bearingChange: [value: number[] | undefined];
  zoomChange: [value: number[] | undefined];
}

/** Events of `examples/pitch-control/PresetButtons.vue`. */
export interface PitchControlPresetButtonsEmits {
  reset: [];
  view3d: [];
  birdsEye: [];
}
