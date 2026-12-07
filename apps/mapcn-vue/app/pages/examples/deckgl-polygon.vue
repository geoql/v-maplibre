<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglPolygon } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Polygon Layer (deck.gl) - mapcn-vue Examples',
    description: 'Render filled and stroked polygons.',
  });

  defineOgImage('SiteDoc', {
    title: 'Polygon Layer (deck.gl)',
    description: 'Render filled and stroked polygons.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `polygon-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.78] as [number, number],
    zoom: 12,
  }));

  const {
    polygonData,
    legendItems,
    getPolygon,
    getFillColor,
    getLineColor,
    codeExample,
  } = useDeckglPolygonExample();
</script>

<template>
  <ComponentDemo
    title="Polygon Layer (deck.gl)"
    description="Render filled and stroked polygons for zones, boundaries, and areas."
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
          <VLayerDeckglPolygon
            id="polygon-layer"
            :data="polygonData"
            :get-polygon="getPolygon"
            :get-fill-color="getFillColor"
            :get-line-color="getLineColor"
            :get-line-width="2"
            :stroked="true"
            :filled="true"
            :pickable="true"
          />
          <VControlLegend
            position="bottom-left"
            type="category"
            title="Zones"
            :layer-ids="['polygon-layer']"
            :items="legendItems"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
