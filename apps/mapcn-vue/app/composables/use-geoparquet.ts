import { decompress as zstdDecompress } from 'fzstd';
import {
  asyncBufferFromUrl,
  parquetMetadataAsync,
  parquetReadObjects,
} from 'hyparquet';
import type { AsyncBuffer, Compressors } from 'hyparquet';
import type {
  GeoParquetFile,
  GeoParquetRowGroup,
  GeoParquetView,
  LoadedRowGroup,
} from '~/types/geoparquet';

/**
 * Every building of Rhode Island from OpenStreetMap, as one GeoParquet 2.0
 * file (native GEOMETRY column, geospatial statistics per row group). Built
 * daily by geomermaids; © OpenStreetMap contributors, ODbL.
 */
export const GEOPARQUET_URL =
  'https://parquetry.geomermaids.com/osm/latest/country=US/state=US-RI/buildings.parquet';

/** Below this zoom a view covers most of the state and buildings are dots. */
export const GEOPARQUET_MIN_ZOOM = 12;

/** The footer of this file is about 14 kB; one 64 kB read holds it. */
const FOOTER_FETCH_BYTES = 65_536;

/** Fallback row-group list before the footer arrives. */
const NO_ROW_GROUPS: never[] = [];

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
  import { VMap, VControlScale, VLayerMaplibreGeojson } from '@geoql/v-maplibre';
  import { asyncBufferFromUrl, parquetMetadataAsync, parquetReadObjects } from 'hyparquet';
  import { decompress } from 'fzstd';

  // 1. Read the footer only (one range request).
  const file = await asyncBufferFromUrl({ url });
  const metadata = await parquetMetadataAsync(file);

  // 2. GeoParquet 2.0: each row group has a bounding box for the native
  //    GEOMETRY column. No bbox column is needed.
  let rowStart = 0;
  const groups = metadata.row_groups.map((group) => {
    const { bbox } = group.columns
      .find((c) => c.meta_data.geospatial_statistics)
      .meta_data.geospatial_statistics;
    const rows = Number(group.num_rows);
    return { bbox, rowStart, rowEnd: (rowStart += rows) };
  });

  // 3. After each map move, read only the row groups the view touches.
  //    hyparquet decodes GEOMETRY (WKB) to GeoJSON geometries.
  async function load(group) {
    const rows = await parquetReadObjects({
      file, metadata,
      columns: ['geometry', 'building'],
      rowStart: group.rowStart, rowEnd: group.rowEnd,
      compressors: { ZSTD: (input, n) => decompress(input, new Uint8Array(n)) },
    });
    loaded.value.push({
      type: 'FeatureCollection',
      features: rows.map((row) => ({
        type: 'Feature', geometry: row.geometry, properties: { building: row.building },
      })),
    });
  }
</script>

<template>
  <VMap :options="mapOptions" class="h-125 w-full" @loaded="onLoaded">
    <VControlScale position="bottom-left" />
    <VLayerMaplibreGeojson
      v-for="(data, i) in loaded"
      :key="i"
      :source-id="\`buildings-\${i}\`"
      :layer-id="\`buildings-\${i}\`"
      :source="{ type: 'geojson', data }"
      :layer="{ type: 'fill', paint: { 'fill-color': '#5eccE6' } }"
    />
  </VMap>
</template>`;

const COLUMNS = ['geometry', 'building', 'name'];

/**
 * Row groups on the map at one time. One group is 51,200 polygons; a phone
 * runs out of memory with the whole file, so a touch device keeps two.
 */
const MAX_ROW_GROUPS_TOUCH = 2;

function maxRowGroups(total: number): number {
  return window.matchMedia('(pointer: coarse)').matches
    ? Math.min(total, MAX_ROW_GROUPS_TOUCH)
    : total;
}

// fzstd is pure JavaScript, so it runs under the site's CSP (no eval, no wasm).
const compressors: Compressors = {
  ZSTD: (input, outputLength) =>
    zstdDecompress(input, new Uint8Array(outputLength)),
};

/**
 * State for the GeoParquet 2.0 example. Reads the file footer once, then
 * reads a row group only when the map view touches its bounding box.
 */
export function useGeoParquet() {
  const file = shallowRef<GeoParquetFile | null>(null);
  const loaded = shallowRef<LoadedRowGroup[]>([]);
  const loadingIndexes = ref<number[]>([]);
  const bytesRead = ref(0);
  const requests = ref(0);
  const error = ref<string | null>(null);
  const zoomedOut = ref(false);

  /** Gallery cards show the row-group outlines only: no data download. */
  const isPreview = inject(GALLERY_PREVIEW_KEY, false);

  let buffer: AsyncBuffer | null = null;
  let lastView: GeoParquetView | null = null;
  const started = new Set<number>();

  const rowsLoaded = computed(() =>
    loaded.value.reduce((sum, group) => sum + group.rows, 0),
  );

  async function open(): Promise<void> {
    try {
      const source = await asyncBufferFromUrl({ url: GEOPARQUET_URL });
      buffer = countingBuffer(source, (bytes) => {
        bytesRead.value += bytes;
        requests.value += 1;
      });
      const metadata = await parquetMetadataAsync(buffer, {
        initialFetchSize: FOOTER_FETCH_BYTES,
      });
      file.value = markRaw({
        ...geoParquetFooter(metadata),
        url: GEOPARQUET_URL,
        byteLength: source.byteLength,
        metadata,
      });
      // The map can report its first view before the footer arrives.
      if (lastView) await loadView(lastView);
    } catch {
      error.value = 'Could not read the GeoParquet file.';
    }
  }

  async function loadRowGroup(group: GeoParquetRowGroup): Promise<void> {
    if (!file.value || !buffer || started.has(group.index)) return;
    started.add(group.index);
    loadingIndexes.value = [...loadingIndexes.value, group.index];
    try {
      const rows = await parquetReadObjects({
        file: buffer,
        metadata: file.value.metadata,
        columns: COLUMNS,
        rowStart: group.rowStart,
        rowEnd: group.rowEnd,
        compressors,
      });
      loaded.value = [
        ...loaded.value,
        markRaw({
          index: group.index,
          rows: rows.length,
          data: buildingsFromRows(rows),
        }),
      ];
    } catch {
      started.delete(group.index);
      error.value = `Could not read row group ${group.index}.`;
    } finally {
      loadingIndexes.value = loadingIndexes.value.filter(
        (index) => index !== group.index,
      );
    }
  }

  /** Call after each map move: reads the row groups the view touches. */
  async function loadView(view: GeoParquetView): Promise<void> {
    lastView = view;
    zoomedOut.value = view.zoom < GEOPARQUET_MIN_ZOOM;
    if (!file.value || isPreview || zoomedOut.value) return;
    const { rowGroups } = file.value;
    const { load, evict } = planRowGroups(
      rowGroupsInView(rowGroups, view.bbox),
      loaded.value.map((group) => group.index),
      maxRowGroups(rowGroups.length),
    );
    if (evict.length > 0) {
      for (const index of evict) started.delete(index);
      loaded.value = loaded.value.filter(
        (group) => !evict.includes(group.index),
      );
    }
    await Promise.all(load.map(loadRowGroup));
  }

  onMounted(open);

  return {
    file,
    loaded,
    loadingIndexes,
    rowsLoaded,
    bytesRead,
    requests,
    zoomedOut,
    error,
    loadView,
    noRowGroups: NO_ROW_GROUPS,
    codeExample: CODE_EXAMPLE,
  };
}
