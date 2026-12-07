import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type {
  Map as MaplibreMap,
  MapOptions,
  MarkerOptions,
} from 'maplibre-gl';
import type { FeatureCollection, LineString } from 'geojson';

export interface LocationPoint {
  id: string;
  name: string;
  coordinates: [number, number];
  type: 'warehouse' | 'store' | 'customer';
}

export interface Connection {
  from: LocationPoint;
  to: LocationPoint;
  distance: number;
  duration: number;
}

export interface ValhallaMatrixLocation {
  lat: number;
  lon: number;
}

export interface ValhallaMatrixCell {
  distance: number;
  time: number;
  from_index: number;
  to_index: number;
}

export interface ValhallaMatrixResponse {
  sources_to_targets: ValhallaMatrixCell[][];
  sources: Array<{ location: ValhallaMatrixLocation }>;
  targets: Array<{ location: ValhallaMatrixLocation }>;
  units: string;
}

/** One marker of the proximity map, with its precomputed style. */
export interface ProximityLocationMarker extends LocationPoint {
  markerOptions: MarkerOptions;
  iconStyle: { backgroundColor: string };
  icon: string;
}

/** Props of `examples/proximity/MapContainer.vue`. */
export interface ProximityMapContainerProps {
  mapOptions: MapOptions;
  mapKey: string;
  mapLoaded: boolean;
  linesWithColor: FeatureCollection<LineString>;
  locationMarkers: ProximityLocationMarker[];
  distanceLegendItems: CategoryLegendItem[];
}

/** Events of `examples/proximity/MapContainer.vue`. */
export interface ProximityMapContainerEmits {
  loaded: [map: MaplibreMap];
  markerClick: [id: string];
}

/** Props of `examples/proximity/LocationList.vue`. */
export interface ProximityLocationListProps {
  locationMarkers: ProximityLocationMarker[];
  rowClass: (id: string) => string;
}

/** Events of `examples/proximity/LocationList.vue`. */
export interface ProximityLocationListEmits {
  toggle: [id: string];
}

/** Props of `examples/proximity/ConnectionTable.vue`. */
export interface ProximityConnectionTableProps {
  visibleConnections: Connection[];
  distancesLoading: boolean;
  distancesError: string | null;
  formatDuration: (seconds: number) => string;
}
