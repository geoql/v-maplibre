<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerCog } from '@geoql/v-maplibre/geotiff';
  import type { CategoryLegendItem } from '@geoql/v-maplibre';

  usePageGeo({
    title: 'COG Layer (deck.gl-raster) - mapcn-vue Examples',
    description:
      'GPU-accelerated Cloud-Optimized GeoTIFF visualization with automatic reprojection.',
  });

  defineOgImage('SiteDoc', {
    title: 'COG Layer (deck.gl-raster)',
    description:
      'GPU-accelerated Cloud-Optimized GeoTIFF visualization with automatic reprojection.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `cog-example-${mapId}`,
    style: mapStyle.value,
    center: [0, 0] as [number, number],
    zoom: 2,
  }));

  const { cogUrl, legendItems, onMapLoaded, handleGeotiffLoad, codeExample } =
    useDeckglCogExample();
</script>

<template>
  <ComponentDemo
    title="COG Layer (deck.gl-raster)"
    description="GPU-accelerated Cloud-Optimized GeoTIFF visualization with automatic reprojection and intelligent tile streaming."
    :code="codeExample"
    registry="map-deckgl-raster"
    full-width
    class="h-full"
  >
    <div class="size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap
          :key="mapStyle"
          :options="mapOptions"
          class="size-full"
          @loaded="onMapLoaded"
        >
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerCog
            id="cog-layer"
            :geotiff="cogUrl"
            @geotiff-load="handleGeotiffLoad"
          />
          <VControlLegend
            :layer-ids="['cog-layer']"
            position="bottom-left"
            type="category"
            title="Sentinel-2 Imagery"
            :items="legendItems"
            :interactive="false"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
