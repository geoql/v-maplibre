<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglGeoArrowScatterplot } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'GeoArrow Points (deck.gl-geoarrow) - mapcn-vue Examples',
    description:
      'City clusters from a native GeoArrow IPC file rendered with VLayerDeckglGeoArrowScatterplot. Each city is a point with an RGB color attribute.',
  });

  defineOgImage('SiteDoc', {
    title: 'GeoArrow Points',
    description: 'City clusters from a native GeoArrow IPC file.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const pointSize = ref<number[]>([30]);
  const opacity = ref<number[]>([220]);

  const mapOptions = computed(() => ({
    container: `geoarrow-example-${mapId}`,
    style: mapStyle.value,
    center: [20, 30] as [number, number],
    zoom: 1.8,
    pitch: 0,
    bearing: 0,
  }));

  const { table, loading, error, pointColor, legendItems, codeExample } =
    useGeoarrowScatterplotExample();

  function updatePointSize(value: number[]): void {
    pointSize.value = value;
  }

  function updateOpacity(value: number[]): void {
    opacity.value = value;
  }
</script>

<template>
  <ComponentDemo
    title="GeoArrow Points (deck.gl-geoarrow)"
    description="City clusters from a native GeoArrow IPC file rendered with VLayerDeckglGeoArrowScatterplot. Each city is a point with struct<x, y> coordinates."
    :code="codeExample"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />

          <VLayerDeckglGeoArrowScatterplot
            id="geoarrow-cities"
            :data="table"
            :get-fill-color="pointColor"
            :get-radius="pointSize[0] ?? 30"
            radius-units="pixels"
            :radius-min-pixels="2"
            :opacity="(opacity[0] ?? 220) / 255"
          />

          <VControlLegend
            :layer-ids="['geoarrow-cities']"
            position="bottom-right"
            type="category"
            title="Cities"
            :items="legendItems"
            :interactive="false"
          />
        </VMap>
      </ClientOnly>

      <ExamplesGeoarrowScatterplotPanel
        :table="table"
        :loading="loading"
        :error="error"
        :point-size="pointSize"
        :opacity="opacity"
        @update:point-size="updatePointSize"
        @update:opacity="updateOpacity"
      />
    </div>
  </ComponentDemo>
</template>
