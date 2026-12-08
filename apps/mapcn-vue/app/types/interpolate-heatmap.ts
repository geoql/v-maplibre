import type { CustomLayerInterface } from 'maplibre-gl';

/** `/api/weather?grid=temperature`. */
export type { TemperatureGridResponse } from '~~/server/types/weather';

/** Props of `examples/interpolate-heatmap/MapContainer.vue`. */
export interface InterpolateHeatmapMapContainerProps {
  isLoading: boolean;
  error: string | null;
  /** The heatmap, a MapLibre custom layer. `null` while the data loads. */
  layer: CustomLayerInterface | null;
}
