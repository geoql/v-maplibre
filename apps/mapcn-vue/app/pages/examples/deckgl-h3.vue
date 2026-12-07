<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglH3Hexagon } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'H3 Hexagon Layer (deck.gl) - mapcn-vue Examples',
    description: 'H3 hexagonal grid visualization.',
  });

  defineOgImage('SiteDoc', {
    title: 'H3 Hexagon Layer (deck.gl)',
    description: 'H3 hexagonal grid visualization.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `h3-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.78] as [number, number],
    zoom: 11,
    pitch: 45,
  }));

  const {
    h3Data,
    legendItems,
    getHexagon,
    getFillColor,
    getElevation,
    codeExample,
  } = useDeckglH3Example();
</script>

<template>
  <ComponentDemo
    title="H3 Hexagon Layer (deck.gl)"
    description="Uber's H3 hexagonal hierarchical geospatial indexing system."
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
          <VControlLegend
            :layer-ids="['h3-layer']"
            position="bottom-left"
            type="category"
            title="Cell Value"
            :items="legendItems"
            :interactive="false"
          />
          <VLayerDeckglH3Hexagon
            id="h3-layer"
            :data="h3Data"
            :get-hexagon="getHexagon"
            :get-fill-color="getFillColor"
            :get-elevation="getElevation"
            :elevation-scale="20"
            :extruded="true"
            :pickable="true"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
