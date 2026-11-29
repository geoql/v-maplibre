<script setup lang="ts">
  usePageGeo({
    title: 'GeoParquet 2.0 in the Browser - mapcn-vue Examples',
    description:
      'Read a GeoParquet 2.0 file with no server: the footer gives a bounding box per row group, and the map downloads only the row groups in view.',
  });

  defineOgImage('SiteDoc', {
    title: 'GeoParquet 2.0',
    description:
      'A 19.8 MB file of 263,000 buildings. The map reads only the row groups in view.',
    category: 'Examples',
  });

  const {
    file,
    loaded,
    loadingIndexes,
    rowsLoaded,
    bytesRead,
    requests,
    zoomedOut,
    error,
    loadView,
  } = useGeoParquet();

  /** Newport, Rhode Island: `[lng, lat, zoom]`. */
  const place = shallowRef<[number, number, number]>([-71.3128, 41.4901, 14.5]);
  const NO_ROW_GROUPS: never[] = [];

  const SCRIPT_END = '</' + 'script>';
  const SCRIPT_START = '<' + 'script setup lang="ts">';

  const codeExample = `${SCRIPT_START}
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
${SCRIPT_END}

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
</script>

<template>
  <ComponentDemo
    title="GeoParquet 2.0 in the Browser"
    description="One 19.8 MB GeoParquet 2.0 file holds every building of Rhode Island (263,000 rows, 6 row groups). The footer gives a bounding box per row group, so the map downloads only the groups in view. No server, no tiles, no WASM. Fly to another town and watch the next row group load."
    :code="codeExample"
    registry="map"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ExamplesGeoparquetBuildingsMap
        :row-groups="file?.rowGroups ?? NO_ROW_GROUPS"
        :loaded="loaded"
        :place="place"
        class="size-full"
        @view="loadView"
      />

      <MapPanel title="GeoParquet 2.0" panel-width="w-80">
        <ExamplesGeoparquetFilePanel
          :file="file"
          :loaded="loaded"
          :loading-indexes="loadingIndexes"
          :rows-loaded="rowsLoaded"
          :bytes-read="bytesRead"
          :requests="requests"
          :zoomed-out="zoomedOut"
          :min-zoom="GEOPARQUET_MIN_ZOOM"
          :error="error"
          @place="place = $event"
        />
      </MapPanel>
    </div>
  </ComponentDemo>
</template>
