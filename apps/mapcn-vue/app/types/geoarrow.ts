import type { Table } from 'apache-arrow';

/** Props of `examples/geoarrow/TextPanel.vue`. */
export interface GeoarrowTextPanelProps {
  table: Table | null;
  loading: boolean;
  error: string | null;
  fontSize: number[];
}

/** Events of `examples/geoarrow/TextPanel.vue`. */
export interface GeoarrowTextPanelEmits {
  'update:fontSize': [fontSize: number[]];
}

/** Props of `examples/geoarrow/MultiLinePanel.vue`. */
export interface GeoarrowMultiLinePanelProps {
  table: Table | null;
  loading: boolean;
  error: string | null;
  widthScale: number[];
  opacity: number[];
}

/** Events of `examples/geoarrow/MultiLinePanel.vue`. */
export interface GeoarrowMultiLinePanelEmits {
  'update:widthScale': [widthScale: number[]];
  'update:opacity': [opacity: number[]];
}

/** Props of `examples/geoarrow/RoutePanel.vue`. */
export interface GeoarrowRoutePanelProps {
  table: Table | null;
  loading: boolean;
  error: string | null;
  widthScale: number[];
  opacity: number[];
}

/** Events of `examples/geoarrow/RoutePanel.vue`. */
export interface GeoarrowRoutePanelEmits {
  'update:widthScale': [widthScale: number[]];
  'update:opacity': [opacity: number[]];
}

/** Props of `examples/geoarrow/MultipointPanel.vue`. */
export interface GeoarrowMultipointPanelProps {
  table: Table | null;
  loading: boolean;
  error: string | null;
  pointSize: number[];
  opacity: number[];
}

/** Events of `examples/geoarrow/MultipointPanel.vue`. */
export interface GeoarrowMultipointPanelEmits {
  'update:pointSize': [pointSize: number[]];
  'update:opacity': [opacity: number[]];
}

/** Props of `examples/geoarrow/TripsPanel.vue`. */
export interface GeoarrowTripsPanelProps {
  table: Table | null;
  loading: boolean;
  error: string | null;
  currentTime: number[];
  speed: number[];
  trailLength: number[];
  maxTime: number;
}

/** Events of `examples/geoarrow/TripsPanel.vue`. */
export interface GeoarrowTripsPanelEmits {
  'update:currentTime': [currentTime: number[]];
  'update:speed': [speed: number[]];
  'update:trailLength': [trailLength: number[]];
}

/** Props of `examples/geoarrow/ScatterplotPanel.vue`. */
export interface GeoarrowScatterplotPanelProps {
  table: Table | null;
  loading: boolean;
  error: string | null;
  pointSize: number[];
  opacity: number[];
}

/** Events of `examples/geoarrow/ScatterplotPanel.vue`. */
export interface GeoarrowScatterplotPanelEmits {
  'update:pointSize': [pointSize: number[]];
  'update:opacity': [opacity: number[]];
}

/** Props of `examples/geoarrow/NycPolygonPanel.vue`. */
export interface GeoarrowNycPolygonPanelProps {
  table: Table | null;
  loading: boolean;
  error: string | null;
  extruded: boolean;
  elevationScale: number[];
  opacity: number[];
}

/** Events of `examples/geoarrow/NycPolygonPanel.vue`. */
export interface GeoarrowNycPolygonPanelEmits {
  'update:extruded': [extruded: boolean];
  'update:elevationScale': [elevationScale: number[]];
  'update:opacity': [opacity: number[]];
}

/** Props of `examples/geoarrow/MixedLayers.vue`. */
export interface GeoarrowMixedLayersProps {
  pointsTable: Table | null;
  linesTable: Table | null;
  polygonsTable: Table | null;
  pointSize: number[];
  lineWidth: number[];
  polyOpacity: number[];
}

/** Props of `examples/geoarrow/MixedPanel.vue`. */
export interface GeoarrowMixedPanelProps {
  loading: boolean;
  error: string | null;
  pointSize: number[];
  lineWidth: number[];
  polyOpacity: number[];
}

/** Events of `examples/geoarrow/MixedPanel.vue`. */
export interface GeoarrowMixedPanelEmits {
  'update:pointSize': [pointSize: number[]];
  'update:lineWidth': [lineWidth: number[]];
  'update:polyOpacity': [polyOpacity: number[]];
}

/** Props of `examples/geoarrow/CountriesPanel.vue`. */
export interface GeoarrowCountriesPanelProps {
  table: Table | null;
  loading: boolean;
  error: string | null;
  extruded: boolean;
  elevationScale: number[];
  opacity: number[];
}

/** Events of `examples/geoarrow/CountriesPanel.vue`. */
export interface GeoarrowCountriesPanelEmits {
  'update:extruded': [extruded: boolean];
  'update:elevationScale': [elevationScale: number[]];
  'update:opacity': [opacity: number[]];
}

/** Props of `examples/geoarrow/CountriesControls.vue`. */
export interface GeoarrowCountriesControlsProps {
  extruded: boolean;
  opacity: number[];
  elevationScale: number[];
}

/** Events of `examples/geoarrow/CountriesControls.vue`. */
export interface GeoarrowCountriesControlsEmits {
  'update:extruded': [extruded: boolean];
  'update:opacity': [opacity: number[]];
  'update:elevationScale': [elevationScale: number[]];
}
