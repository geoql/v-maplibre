import type { Map } from 'maplibre-gl';
import type { WindDataPoint, ColorStop } from '@geoql/v-maplibre/wind';

/** `/api/weather?grid=wind`. */
export type { WindGridResponse } from '~~/server/types/weather';

export interface WindControls {
  numParticles: number[];
  maxAge: number[];
  speedFactor: number[];
  lineWidth: number[];
  speedRange: [number, number];
}

/** Props of `examples/wind/MapContainer.vue`. */
export interface WindMapContainerProps {
  windData: WindDataPoint[];
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  colorRamp: ColorStop[];
  numParticles: number;
  maxAge: number;
  speedFactor: number;
  lineWidth: number;
  speedRange: [number, number];
}

/** Events of `examples/wind/MapContainer.vue`. */
export interface WindMapContainerEmits {
  load: [map: Map];
  refresh: [];
  windLoaded: [];
  windError: [error: Error];
}

/** Props of `examples/wind/Overlays.vue`. */
export interface WindOverlaysProps {
  isLoading: boolean;
  empty: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

/** Events of `examples/wind/Overlays.vue`. */
export interface WindOverlaysEmits {
  refresh: [];
}

/** Props of `examples/wind/ControlPanel.vue`. */
export interface WindControlPanelProps {
  dataPointCount: number;
}
