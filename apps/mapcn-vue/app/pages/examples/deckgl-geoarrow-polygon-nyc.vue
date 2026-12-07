<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglGeoArrowPolygon } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'GeoArrow NYC Polygons (deck.gl-geoarrow) - mapcn-vue Examples',
    description:
      'NYC borough outlines from a synthetic GeoArrow IPC file rendered with VLayerDeckglGeoArrowPolygon. Demonstrates MultiPolygon geometry with multiple disjoint shapes.',
  });

  defineOgImage('SiteDoc', {
    title: 'GeoArrow NYC Polygons',
    description: 'NYC borough outlines from a GeoArrow IPC file.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `geoarrow-example-${mapId}`,
    style: mapStyle.value,
    center: [-73.95, 40.7] as [number, number],
    zoom: 10,
    pitch: extruded.value ? 45 : 0,
    bearing: 0,
  }));

  const {
    table,
    loading,
    error,
    legendItems,
    extruded,
    elevationScale,
    opacity,
    fillColor,
    updateExtruded,
    updateElevationScale,
    updateOpacity,
    codeExample,
  } = useGeoarrowPolygonNycExample();
</script>

<template>
  <ComponentDemo
    title="GeoArrow NYC Polygons (deck.gl-geoarrow)"
    description="NYC borough outlines from a synthetic GeoArrow IPC file. Demonstrates MultiPolygon geometry with multiple disjoint shapes, and the flat/extruded mode toggle."
    :code="codeExample"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerDeckglGeoArrowPolygon
            id="geoarrow-nyc"
            :data="table"
            :get-fill-color="fillColor"
            :get-line-color="[200, 220, 255, 255]"
            :line-width-min-pixels="1"
            stroked
            filled
            pickable
            :extruded="extruded"
            :get-elevation="extruded ? elevationScale[0] : 0"
          />

          <VControlLegend
            :layer-ids="['geoarrow-nyc']"
            position="bottom-right"
            type="category"
            title="NYC Boroughs"
            :items="legendItems"
            :interactive="false"
          />
        </VMap>
      </ClientOnly>

      <ExamplesGeoarrowNycPolygonPanel
        :table="table"
        :loading="loading"
        :error="error"
        :extruded="extruded"
        :elevation-scale="elevationScale"
        :opacity="opacity"
        @update:extruded="updateExtruded"
        @update:elevation-scale="updateElevationScale"
        @update:opacity="updateOpacity"
      />
    </div>
  </ComponentDemo>
</template>
