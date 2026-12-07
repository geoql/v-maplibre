<script setup lang="ts">
  import {
    VMap,
    VLayerMaplibreVideo,
    VControlNavigation,
    VControlScale,
  } from '@geoql/v-maplibre';
  import type { VideoSourceSpecification } from 'maplibre-gl';

  usePageGeo({
    title: 'Video Layer - mapcn-vue Examples',
    description: 'Overlay video on specific map coordinates.',
  });

  defineOgImage('SiteDoc', {
    title: 'Video Layer',
    description: 'Overlay video on specific map coordinates.',
    category: 'MapLibre',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `video-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.78] as [number, number],
    zoom: 12,
  }));

  // Video source - using a sample video
  const videoSource: VideoSourceSpecification = {
    type: 'video',
    urls: [
      'https://static-assets.mapbox.com/mapbox-gl-js/drone.mp4',
      'https://static-assets.mapbox.com/mapbox-gl-js/drone.webm',
    ],
    coordinates: [
      [-122.45, 37.82], // top-left
      [-122.35, 37.82], // top-right
      [-122.35, 37.74], // bottom-right
      [-122.45, 37.74], // bottom-left
    ],
  };

  // Video layer configuration
  const videoLayer = {
    id: 'video-overlay',
    type: 'raster' as const,
    source: 'video-source',
    paint: {
      'raster-opacity': 0.9,
    },
  };

  const { codeExample } = useMaplibreVideoExample();
</script>

<template>
  <ComponentDemo
    title="Video Layer"
    description="Overlay georeferenced video content on specific map coordinates."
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
          <VLayerMaplibreVideo
            source-id="video-source"
            layer-id="video-overlay"
            :source="videoSource"
            :layer="videoLayer"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
