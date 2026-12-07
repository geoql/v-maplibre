<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglHexagon } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Hexagon Layer (deck.gl) - mapcn-vue Examples',
    description: '3D hexagonal binning aggregation visualization.',
  });

  defineOgImage('SiteDoc', {
    title: 'Hexagon Layer (deck.gl)',
    description: '3D hexagonal binning aggregation visualization.',
    category: 'deck.gl',
  });

  const mapId = useId();
  const { mapStyle } = useMapStyle();

  const mapOptions = computed(() => ({
    container: `hexagon-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.78] as [number, number],
    zoom: 11,
    pitch: 45,
    bearing: -17,
  }));

  const { hexagonData, legendItems, getPosition, codeExample } =
    useHexagonExample();
</script>

<template>
  <ComponentDemo
    title="Hexagon Layer (deck.gl)"
    description="3D hexagonal binning for point aggregation with elevation."
    :code="codeExample"
    registry="map-deckgl-aggregation"
    full-width
    class="h-full"
  >
    <div class="size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerDeckglHexagon
            id="hexagon-layer"
            :data="hexagonData"
            :get-position="getPosition"
            :radius="200"
            :elevation-scale="50"
            :elevation-range="[0, 1000]"
            :extruded="true"
            :pickable="true"
            :color-range="[
              [255, 255, 178],
              [254, 217, 118],
              [254, 178, 76],
              [253, 141, 60],
              [240, 59, 32],
              [189, 0, 38],
            ]"
          />
          <VControlLegend
            :layer-ids="['hexagon-layer']"
            position="bottom-left"
            type="gradient"
            title="Point Density"
            :items="legendItems"
            :interactive="false"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
