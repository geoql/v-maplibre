<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglSolidPolygon } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Solid Polygon Layer (deck.gl) - mapcn-vue Examples',
    description: '3D extruded solid polygons visualization.',
  });

  defineOgImage('SiteDoc', {
    title: 'Solid Polygon Layer (deck.gl)',
    description: '3D extruded solid polygons visualization.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `solid-polygon-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.78] as [number, number],
    zoom: 13,
    pitch: 45,
    bearing: 0,
  }));

  const {
    buildings,
    legendItems,
    getPolygon,
    getFillColor,
    getElevation,
    codeExample,
  } = useDeckglSolidPolygonExample();
</script>

<template>
  <ComponentDemo
    title="Solid Polygon Layer (deck.gl)"
    description="Render 3D extruded polygons with solid fills and optional wireframe."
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
          <VLayerDeckglSolidPolygon
            id="solid-polygon-layer"
            :data="buildings"
            :get-polygon="getPolygon"
            :get-fill-color="getFillColor"
            :get-elevation="getElevation"
            :extruded="true"
            :wireframe="true"
            :pickable="true"
            :elevation-scale="1"
          />
          <VControlLegend
            position="bottom-left"
            type="category"
            title="Buildings"
            :layer-ids="['solid-polygon-layer']"
            :items="legendItems"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
