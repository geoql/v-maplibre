import type { Map } from 'maplibre-gl';

export interface WeatherPoint {
  lat: number;
  lon: number;
  val: number;
}

/** Props of `examples/interpolate-heatmap/MapContainer.vue`. */
export interface InterpolateHeatmapMapContainerProps {
  isLoading: boolean;
  error: string | null;
}

/** Events of `examples/interpolate-heatmap/MapContainer.vue`. */
export interface InterpolateHeatmapMapContainerEmits {
  loaded: [map: Map];
}
