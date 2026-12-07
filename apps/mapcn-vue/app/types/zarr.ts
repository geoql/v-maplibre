import type { Slice } from 'zarrita';
import type { Texture } from '@luma.gl/core';
import type { Map as MaplibreMap, MapOptions } from 'maplibre-gl';
import type { RenderTileResult } from '@developmentseed/deck.gl-raster';
import type {
  GetTileDataOptions,
  ZarrInput,
} from '@developmentseed/deck.gl-zarr';
import type * as zarr from 'zarrita';

/**
 * A Zarr v3 selection: one entry per array dimension — an index, a range or
 * `null` for the full extent of that dimension.
 */
export type ZarrSelection = (number | Slice | null)[];

/**
 * Tile payload handed to the render pipeline of a Zarr layer: the decoded
 * pixels plus the size of the tile they describe.
 */
export interface ZarrTileData {
  width: number;
  height: number;
  byteLength?: number;
  data: Float32Array | Int8Array;
}

/**
 * Tile payload of the AEF mosaic: the embedding bands are uploaded to the GPU
 * as an int8 texture, so the tile carries the texture instead of the pixels.
 */
export interface AefTileData {
  width: number;
  height: number;
  byteLength: number;
  texture: Texture;
}

/** Props of `examples/zarr/EcmwfPanel.vue`. */
export interface ZarrEcmwfPanelProps {
  loading: boolean;
  error: string | null;
  initTimeCount: number;
  initTimeIdx: number;
}

/** Events of `examples/zarr/EcmwfPanel.vue`. */
export interface ZarrEcmwfPanelEmits {
  'update:initTimeIdx': [initTimeIdx: number];
}

/** One preset camera location of the AEF mosaic example. */
export interface AefLocation {
  id: string;
  label: string;
  longitude: number;
  latitude: number;
  zoom: number;
}

/** Selection over the AEF Zarr array: annual snapshot, all bands. */
export type AefSelection = { time: number; band: null };

/** Props of `examples/aef-mosaic/MapCanvas.vue`. */
export interface AefMapCanvasProps {
  mapOptions: MapOptions;
  mapKey: string;
  zarrNode: ZarrInput | null;
  selection: AefSelection;
  rootAttrs: unknown;
  getTileData: (
    arr: zarr.Array<'int8', zarr.Readable>,
    options: GetTileDataOptions,
  ) => Promise<AefTileData>;
  renderTile: (data: AefTileData) => RenderTileResult;
}

/** Events of `examples/aef-mosaic/MapCanvas.vue`. */
export interface AefMapCanvasEmits {
  loaded: [map: MaplibreMap];
}

/** Props of `examples/aef-mosaic/BandField.vue`. */
export interface AefBandFieldProps {
  id: string;
  label: string;
  min: number;
  max: number;
  boxed?: boolean;
}

/** Props of `examples/aef-mosaic/RescaleField.vue`. */
export interface AefRescaleFieldProps {
  id: string;
  label: string;
}

/** Props of `examples/aef-mosaic/ControlsPanel.vue`. */
export interface AefControlsPanelProps {
  loading: boolean;
  error: string | null;
  numBands: number;
  numYears: number;
  yearOrigin: number;
  year: number;
  minZoom: number;
  locations: readonly AefLocation[];
  currentLocation: AefLocation;
}

/** Props of `examples/aef-mosaic/ShaderPanel.vue`. */
export interface AefShaderPanelProps {
  numBands: number;
}
