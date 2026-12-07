<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VControlLidar } from '@geoql/v-maplibre/lidar';

  usePageGeo({
    title: 'EPT Streaming - LiDAR Examples - mapcn-vue',
    description:
      'Entwine Point Tile (EPT) streaming for large point cloud datasets with viewport-based loading.',
  });

  defineOgImage('SiteDoc', {
    title: 'EPT Streaming',
    description:
      'Entwine Point Tile (EPT) streaming for large point cloud datasets with viewport-based loading.',
    category: 'LiDAR',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `lidar-ept-example-${mapId}`,
    style: mapStyle.value,
    center: [-6.26, 53.34] as [number, number],
    zoom: 14,
    pitch: 60,
    maxPitch: 85,
  }));

  const { legendItems, eptUrl, lidarOptions, codeExample } =
    useLidarEptExample();

  const handleLoad = (info: unknown) => {
    console.log('EPT point cloud loaded:', info);
  };

  const handleError = (error: unknown) => {
    console.error('Failed to load EPT point cloud:', error);
  };

  const handleStreamingProgress = (progress: unknown) => {
    console.log('Streaming progress:', progress);
  };
</script>

<template>
  <ComponentDemo
    title="EPT Streaming"
    description="Entwine Point Tile (EPT) is a directory-based format for serving large point clouds over HTTP. Points stream dynamically based on your viewport, enabling visualization of datasets with billions of points."
    :code="codeExample"
    registry="map-control-lidar"
    full-width
    class="h-full"
  >
    <div class="size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VControlLegend
            :layer-ids="['lidar-points']"
            position="bottom-left"
            type="gradient"
            title="Elevation"
            :items="legendItems"
            :interactive="false"
          />
          <VControlLidar
            position="top-right"
            :options="lidarOptions"
            :default-url="eptUrl"
            @load="handleLoad"
            @loaderror="handleError"
            @streamingprogress="handleStreamingProgress"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
