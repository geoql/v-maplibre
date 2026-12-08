<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglMVT } from '@geoql/v-maplibre/deck.gl';
  import mvtWorkerUrl from '@loaders.gl/mvt/mvt-worker.js?url';

  usePageGeo({
    title: 'MVT Layer (deck.gl) - mapcn-vue Examples',
    description: 'Mapbox Vector Tiles visualization with deck.gl.',
  });

  defineOgImage('SiteDoc', {
    title: 'MVT Layer (deck.gl)',
    description: 'Mapbox Vector Tiles visualization with deck.gl.',
    category: 'deck.gl',
  });

  // loaders.gl gets its tile-parsing worker from unpkg.com by default. This
  // serves the same file from the installed npm package.
  const mvtLoadOptions = { mvt: { workerUrl: mvtWorkerUrl } };

  const mapId = useId();
  const { mapStyle } = useMapStyle();

  const mapOptions = computed(() => ({
    container: `mvt-example-${mapId}`,
    style: mapStyle.value,
    center: [-74.01, 40.707] as [number, number],
    zoom: 14,
    pitch: 45,
  }));

  const {
    mvtUrl,
    mvtMaxZoom,
    getFillColor,
    getLineColor,
    legendItems,
    codeExample,
  } = useDeckglMvtExample();
</script>

<template>
  <ComponentDemo
    title="MVT Layer (deck.gl)"
    description="Render Mapbox Vector Tiles with custom styling using deck.gl."
    :code="codeExample"
    registry="map-deckgl-geo"
    full-width
    class="h-full"
  >
    <div class="size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerDeckglMVT
            id="mvt-layer"
            :data="mvtUrl"
            :max-zoom="mvtMaxZoom"
            :load-options="mvtLoadOptions"
            :get-fill-color="getFillColor"
            :get-line-color="getLineColor"
            :line-width-min-pixels="1"
            :pickable="true"
          />
          <VControlLegend
            :layer-ids="['mvt-layer']"
            position="bottom-left"
            type="category"
            title="Feature Type"
            :items="legendItems"
            :interactive="false"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
