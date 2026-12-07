<script setup lang="ts">
  import {
    VMap,
    VLayerMaplibreImage,
    VControlNavigation,
    VControlScale,
  } from '@geoql/v-maplibre';
  import type { ImageSourceSpecification } from 'maplibre-gl';

  usePageGeo({
    title: 'Image Layer - mapcn-vue Examples',
    description: 'Overlay images on specific map coordinates.',
  });

  defineOgImage('SiteDoc', {
    title: 'Image Layer',
    description: 'Overlay images on specific map coordinates.',
    category: 'MapLibre',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `image-example-${mapId}`,
    style: mapStyle.value,
    center: [-80.425, 46.437] as [number, number],
    zoom: 4,
  }));

  // Image source - using a weather radar image from MapLibre docs example
  const imageSource: ImageSourceSpecification = {
    type: 'image',
    url: 'https://docs.mapbox.com/mapbox-gl-js/assets/radar.gif',
    coordinates: [
      [-80.425, 46.437], // top-left
      [-71.516, 46.437], // top-right
      [-71.516, 37.936], // bottom-right
      [-80.425, 37.936], // bottom-left
    ],
  };

  // Image layer configuration
  const imageLayer = {
    id: 'image-overlay',
    type: 'raster' as const,
    source: 'image-source',
    paint: {
      'raster-opacity': 0.85,
      'raster-fade-duration': 0,
    },
  };

  const { codeExample } = useMaplibreImageExample();
</script>

<template>
  <ComponentDemo
    title="Image Layer"
    description="Overlay georeferenced images on specific map coordinates."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <div class="size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerMaplibreImage
            source-id="image-source"
            layer-id="image-overlay"
            :source="imageSource"
            :layer="imageLayer"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
