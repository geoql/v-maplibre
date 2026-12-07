import type { CustomLayerInterface } from 'maplibre-gl';

export interface WeatherPoint {
  lat: number;
  lon: number;
  val: number;
}

/** Props of `examples/interpolate-heatmap/MapContainer.vue`. */
export interface InterpolateHeatmapMapContainerProps {
  isLoading: boolean;
  error: string | null;
  /** The heatmap, a MapLibre custom layer. `null` while the data loads. */
  layer: CustomLayerInterface | null;
}
