<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VControlLidar } from '@geoql/v-maplibre/lidar';

  usePageGeo({
    title: 'COPC Streaming - LiDAR Examples - mapcn-vue',
    description:
      'Cloud-Optimized Point Cloud with dynamic viewport-based loading for large LiDAR datasets.',
  });

  defineOgImage('SiteDoc', {
    title: 'COPC Streaming',
    description:
      'Cloud-Optimized Point Cloud with dynamic viewport-based loading for large LiDAR datasets.',
    category: 'LiDAR',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `lidar-example-${mapId}`,
    style: mapStyle.value,
    center: [-123.075, 44.05] as [number, number],
    zoom: 14,
    pitch: 60,
    maxPitch: 85,
  }));

  const { legendItems, copcUrl, lidarOptions, codeExample } =
    useLidarCopcExample();

  const handleLoad = (info: unknown) => {
    console.log('Point cloud loaded:', info);
  };

  const handleError = (error: unknown) => {
    console.error('Failed to load point cloud:', error);
  };
</script>

<template>
  <ComponentDemo
    title="COPC Streaming"
    description="Cloud-Optimized Point Cloud (COPC) with dynamic viewport-based loading. Only points visible in the current view are loaded, dramatically reducing memory usage for large datasets."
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
            :default-url="copcUrl"
            @load="handleLoad"
            @loaderror="handleError"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
