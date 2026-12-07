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
    noRowGroups,
    codeExample,
  } = useGeoParquet();

  /** Newport, Rhode Island: `[lng, lat, zoom]`. */
  const place = shallowRef<[number, number, number]>([-71.3128, 41.4901, 14.5]);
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
        :row-groups="file?.rowGroups ?? noRowGroups"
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
