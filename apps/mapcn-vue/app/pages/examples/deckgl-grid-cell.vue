<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglGridCell } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Grid Cell Layer (deck.gl) - mapcn-vue Examples',
    description: '3D grid cell visualization for aggregated data.',
  });

  defineOgImage('SiteDoc', {
    title: 'Grid Cell Layer (deck.gl)',
    description: '3D grid cell visualization for aggregated data.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `grid-cell-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.78] as [number, number],
    zoom: 11,
    pitch: 45,
    bearing: 0,
  }));

  const {
    gridData,
    legendItems,
    getPosition,
    getElevation,
    getFillColor,
    codeExample,
  } = useGridCellExample();
</script>

<template>
  <ComponentDemo
    title="Grid Cell Layer (deck.gl)"
    description="Render pre-aggregated data as 3D grid cells with elevation and color mapping."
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
          <VLayerDeckglGridCell
            id="grid-cell-layer"
            :data="gridData"
            :get-position="getPosition"
            :get-fill-color="getFillColor"
            :get-elevation="getElevation"
            :cell-size="2000"
            :extruded="true"
            :coverage="0.9"
            :pickable="true"
          />
          <VControlLegend
            :layer-ids="['grid-cell-layer']"
            position="bottom-left"
            type="gradient"
            title="Cell Value"
            :items="legendItems"
            :interactive="false"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
