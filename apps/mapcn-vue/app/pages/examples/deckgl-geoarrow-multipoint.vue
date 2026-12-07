<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglGeoArrowScatterplot } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'GeoArrow Multipoint (deck.gl-geoarrow) - mapcn-vue Examples',
    description:
      'Individual city locations from a GeoArrow IPC file rendered with VLayerDeckglGeoArrowScatterplot. Each city is stored as a Point in a MultiPoint geometry collection.',
  });

  defineOgImage('SiteDoc', {
    title: 'GeoArrow Multipoint',
    description: 'City points from a GeoArrow IPC file.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const pointSize = ref<number[]>([8]);
  const opacity = ref<number[]>([255]);

  const mapOptions = computed(() => ({
    container: `geoarrow-example-${mapId}`,
    style: mapStyle.value,
    center: [10, 30] as [number, number],
    zoom: 1.8,
    pitch: 0,
    bearing: 0,
  }));

  const { table, loading, error, pointColor, legendItems, codeExample } =
    useGeoarrowMultipointExample();

  function updatePointSize(value: number[]): void {
    pointSize.value = value;
  }

  function updateOpacity(value: number[]): void {
    opacity.value = value;
  }
</script>

<template>
  <ComponentDemo
    title="GeoArrow Multipoint (deck.gl-geoarrow)"
    description="Individual city locations from a GeoArrow IPC file. Same dataset as the Points example, rendered as small individual dots instead of clustered halos."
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
            id="geoarrow-multipoint"
            :data="table"
            :get-fill-color="pointColor"
            :get-radius="pointSize[0] ?? 8"
            radius-units="pixels"
            :radius-min-pixels="2"
            :opacity="(opacity[0] ?? 255) / 255"
          />

          <VControlLegend
            :layer-ids="['geoarrow-multipoint']"
            position="bottom-right"
            type="category"
            title="Cities"
            :items="legendItems"
            :interactive="false"
          />
        </VMap>
      </ClientOnly>

      <ExamplesGeoarrowMultipointPanel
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
