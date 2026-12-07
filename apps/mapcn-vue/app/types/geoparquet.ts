import type { FileMetaData } from 'hyparquet';

/** `[west, south, east, north]` in degrees. */
export type GeoParquetBbox = [number, number, number, number];

/** One row group of a GeoParquet file, from the file footer only. */
export interface GeoParquetRowGroup {
  index: number;
  /** First row of the group in the file. */
  rowStart: number;
  /** One past the last row of the group. */
  rowEnd: number;
  /** Compressed size of all columns of the group. */
  bytes: number;
  /** Bounding box from the geospatial statistics of the geometry column. */
  bbox: GeoParquetBbox;
}

/** What the footer of a GeoParquet file says, before any row is read. */
export interface GeoParquetFooter {
  /** `version` of the optional `geo` metadata, or `null` when it is absent. */
  version: string | null;
  /** Name of the first column with the native GEOMETRY or GEOGRAPHY type. */
  geometryColumn: string;
  rows: number;
  rowGroups: GeoParquetRowGroup[];
}

/** An open file: the footer facts plus what hyparquet needs to read rows. */
export interface GeoParquetFile extends GeoParquetFooter {
  url: string;
  byteLength: number;
  metadata: FileMetaData;
}

export type BuildingKind = 'home' | 'apartments' | 'work' | 'other';

export interface BuildingProperties {
  kind: BuildingKind;
  building: string;
  name: string | null;
}

export type BuildingCollection = GeoJSON.FeatureCollection<
  GeoJSON.Geometry,
  BuildingProperties
>;

/** A row group whose rows are on the map. */
export interface LoadedRowGroup {
  index: number;
  rows: number;
  data: BuildingCollection;
}

/** The current map view, as the map reports it after a move. */
export interface GeoParquetView {
  bbox: GeoParquetBbox;
  zoom: number;
}

/** Props of `examples/geoparquet/BuildingsMap.vue`. */
export interface GeoParquetBuildingsMapProps {
  rowGroups: GeoParquetRowGroup[];
  loaded: LoadedRowGroup[];
  /** `[lng, lat, zoom]` to fly to; a new array starts a new flight. */
  place: [number, number, number];
}

/** Events of `examples/geoparquet/BuildingsMap.vue`. */
export interface GeoParquetBuildingsMapEmits {
  view: [view: GeoParquetView];
}

/** A place that `examples/geoparquet/FilePanel.vue` can fly to. */
export interface GeoParquetPlace {
  name: string;
  place: [number, number, number];
}

/** State of one row-group cell in `examples/geoparquet/FilePanel.vue`. */
export type GeoParquetCellState = 'loaded' | 'loading' | 'pending';

/** Props of `examples/geoparquet/FilePanel.vue`. */
export interface GeoParquetFilePanelProps {
  file: GeoParquetFile | null;
  loaded: LoadedRowGroup[];
  loadingIndexes: number[];
  rowsLoaded: number;
  bytesRead: number;
  requests: number;
  zoomedOut: boolean;
  minZoom: number;
  error: string | null;
}

/** Events of `examples/geoparquet/FilePanel.vue`. */
export interface GeoParquetFilePanelEmits {
  place: [place: [number, number, number]];
}
