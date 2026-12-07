<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglGeoArrowPolygon } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'GeoArrow Polygons (deck.gl-geoarrow) - mapcn-vue Examples',
    description:
      'Country boundaries from a native GeoArrow IPC file rendered with VLayerDeckglGeoArrowPolygon. Zero GeoJSON parsing: Arrow RecordBatch goes straight to the GPU.',
  });

  defineOgImage('SiteDoc', {
    title: 'GeoArrow Polygons',
    description:
      'Natural Earth countries from a native GeoArrow IPC file rendered with deck.gl-geoarrow.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `geoarrow-example-${mapId}`,
    style: mapStyle.value,
    center: [10, 30] as [number, number],
    zoom: 1.5,
    pitch: 0,
    bearing: 0,
  }));

  const {
    table,
    legendItems,
    fillOpacity,
    panelProps,
    panelHandlers,
    codeExample,
  } = useGeoarrowExample();
</script>

<template>
  <ComponentDemo
    title="GeoArrow Polygons (deck.gl-geoarrow)"
    description="Country boundaries from a native GeoArrow IPC file rendered with VLayerDeckglGeoArrowPolygon. Zero GeoJSON parsing — Arrow RecordBatch goes straight to the GPU."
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
            id="geoarrow-countries"
            :data="table"
            :get-fill-color="fillOpacity"
            :get-line-color="[200, 220, 255, 255]"
            :line-width-min-pixels="0.5"
            stroked
            filled
            pickable
          />

          <VControlLegend
            :layer-ids="['geoarrow-countries']"
            position="bottom-right"
            type="category"
            title="Natural Earth Countries"
            :items="legendItems"
            :interactive="false"
          />
        </VMap>
      </ClientOnly>

      <ExamplesGeoarrowCountriesPanel
        v-bind="panelProps"
        v-on="panelHandlers"
      />
    </div>
  </ComponentDemo>
</template>
