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
