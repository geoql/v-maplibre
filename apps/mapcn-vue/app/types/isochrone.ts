import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { Map, MapOptions, Marker } from 'maplibre-gl';
import type { Feature, FeatureCollection, Polygon } from 'geojson';

export interface IsochroneContour {
  time?: number;
  distance?: number;
  color?: string;
}

export type IsochroneFeatureProperties = {
  fill: string;
  fillOpacity: number;
  'fill-opacity': number;
  fillColor: string;
  color: string;
  contour: number;
  opacity: number;
  metric: string;
};

export type IsochroneFeature = Feature<Polygon, IsochroneFeatureProperties>;

export type IsochroneResponse = FeatureCollection<
  Polygon,
  IsochroneFeatureProperties
>;

export type TransportMode = 'auto' | 'bicycle' | 'pedestrian';

export interface TransportModeOption {
  value: TransportMode;
  label: string;
  icon: string;
}

export type MetricType = 'time' | 'distance';

export interface IsochroneMarkerDragEndEvent {
  target: Marker;
}

/** Props of `examples/isochrone/MapContainer.vue`. */
export interface IsochroneMapContainerProps {
  mapOptions: MapOptions;
  mapKey: string;
  mapLoaded: boolean;
  isochroneData: IsochroneResponse | null;
  originPoint: [number, number];
  legendItems: CategoryLegendItem[];
  legendTitle: string;
}

/** Events of `examples/isochrone/MapContainer.vue`. */
export interface IsochroneMapContainerEmits {
  loaded: [map: Map];
  markerDragEnd: [event: IsochroneMarkerDragEndEvent];
}

/** Props of `examples/isochrone/Panel.vue`. */
export interface IsochronePanelProps {
  selectedMetric: MetricType;
  selectedMode: TransportMode;
  transportModes: TransportModeOption[];
  isLoading: boolean;
  modeClass: (mode: TransportMode) => string;
}

/** Events of `examples/isochrone/Panel.vue`. */
export interface IsochronePanelEmits {
  metricChange: [metric: MetricType];
  modeChange: [mode: TransportMode];
}

/** Props of `examples/isochrone/StatusOverlay.vue`. */
export interface IsochroneStatusOverlayProps {
  isLoading: boolean;
  error: string | null;
}
