<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglColumn } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Column Layer (deck.gl) - mapcn-vue Examples',
    description: '3D column/bar chart visualization on the map.',
  });

  defineOgImage('SiteDoc', {
    title: 'Column Layer (deck.gl)',
    description: '3D column/bar chart visualization on the map.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `column-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.78] as [number, number],
    zoom: 12,
    pitch: 45,
    bearing: -17,
  }));

  const {
    columnData,
    legendItems,
    getPosition,
    getElevation,
    getFillColor,
    codeExample,
  } = useDeckglColumnExample();
</script>

<template>
  <ComponentDemo
    title="Column Layer (deck.gl)"
    description="3D extruded columns for data visualization on the map."
    :code="codeExample"
    registry="map-deckgl-core"
    full-width
    class="h-full"
  >
    <div class="size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerDeckglColumn
            id="column-layer"
            :data="columnData"
            :get-position="getPosition"
            :get-elevation="getElevation"
            :get-fill-color="getFillColor"
            :disk-resolution="12"
            :radius="50"
            :extruded="true"
            :pickable="true"
          />
          <VControlLegend
            position="bottom-left"
            type="category"
            title="Column Categories"
            :layer-ids="['column-layer']"
            :items="legendItems"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
