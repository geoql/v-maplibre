<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';

  usePageGeo({
    title: 'GeoArrow All Geometries (deck.gl-geoarrow) - mapcn-vue Examples',
    description:
      'Demonstrates Point, LineString, and Polygon geometries in a single view, loaded from three separate GeoArrow IPC files.',
  });

  defineOgImage('SiteDoc', {
    title: 'GeoArrow All Geometries',
    description: 'Point, LineString, and Polygon from GeoArrow IPC files.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `geoarrow-example-${mapId}`,
    style: mapStyle.value,
    center: [-30, 20] as [number, number],
    zoom: 2,
    pitch: 0,
    bearing: 0,
  }));

  const {
    pointsTable,
    linesTable,
    polygonsTable,
    pointSize,
    lineWidth,
    polyOpacity,
    legendItems,
    panelProps,
    panelHandlers,
    codeExample,
  } = useGeoarrowMixedExample();
</script>

<template>
  <ComponentDemo
    title="GeoArrow All Geometries (deck.gl-geoarrow)"
    description="Point, LineString, and Polygon geometries in one view — each layer reads its own GeoArrow IPC file and renders to a shared MapboxOverlay canvas."
    :code="codeExample"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />

          <ExamplesGeoarrowMixedLayers
            :points-table="pointsTable"
            :lines-table="linesTable"
            :polygons-table="polygonsTable"
            :point-size="pointSize"
            :line-width="lineWidth"
            :poly-opacity="polyOpacity"
          />

          <VControlLegend
            :layer-ids="[
              'geoarrow-mixed-polys',
              'geoarrow-mixed-lines',
              'geoarrow-mixed-points',
            ]"
            position="bottom-right"
            type="category"
            title="Geometry Types"
            :items="legendItems"
            :interactive="false"
          />
        </VMap>
      </ClientOnly>

      <ExamplesGeoarrowMixedPanel v-bind="panelProps" v-on="panelHandlers" />
    </div>
  </ComponentDemo>
</template>
