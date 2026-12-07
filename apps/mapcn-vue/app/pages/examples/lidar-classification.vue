<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VControlLidar } from '@geoql/v-maplibre/lidar';

  usePageGeo({
    title: 'Classification Filter - LiDAR Examples - mapcn-vue',
    description:
      'Filter LiDAR point clouds by ASPRS classification types like ground, buildings, and vegetation.',
  });

  defineOgImage('SiteDoc', {
    title: 'Classification Filter',
    description:
      'Filter LiDAR point clouds by ASPRS classification types like ground, buildings, and vegetation.',
    category: 'LiDAR',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `lidar-classification-example-${mapId}`,
    style: mapStyle.value,
    center: [-123.075, 44.05] as [number, number],
    zoom: 14,
    pitch: 60,
    maxPitch: 85,
  }));

  const { legendItems, copcUrl, lidarOptions, codeExample } =
    useLidarClassificationExample();

  const handleLoad = (info: unknown) => {
    console.log('Point cloud loaded:', info);
  };

  const handleError = (error: unknown) => {
    console.error('Failed to load point cloud:', error);
  };
</script>

<template>
  <ComponentDemo
    title="Classification Filter"
    description="Filter LiDAR point clouds by ASPRS classification types. Show or hide ground, buildings, vegetation, and other classification categories interactively."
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
            type="category"
            title="ASPRS Classification"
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
