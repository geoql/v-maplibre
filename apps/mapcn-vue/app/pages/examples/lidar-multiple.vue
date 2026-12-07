<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VControlLidar } from '@geoql/v-maplibre/lidar';

  usePageGeo({
    title: 'Multiple Point Clouds - LiDAR Examples - mapcn-vue',
    description:
      'Load and manage multiple LiDAR point cloud datasets simultaneously.',
  });

  defineOgImage('SiteDoc', {
    title: 'Multiple Point Clouds',
    description:
      'Load and manage multiple LiDAR point cloud datasets simultaneously.',
    category: 'LiDAR',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `lidar-multiple-example-${mapId}`,
    style: mapStyle.value,
    // Red Rocks EPT bounds (EPSG:26913) span ~880 m centred here.
    center: [-105.205048, 39.6653] as [number, number],
    zoom: 15.5,
    pitch: 45,
    maxPitch: 85,
  }));

  const {
    lidarRef,
    legendItems,
    lidarOptions,
    handleLoad,
    handleError,
    codeExample,
  } = useLidarMultipleExample();
</script>

<template>
  <ComponentDemo
    title="Multiple Point Clouds"
    description="Load and manage multiple LiDAR datasets in a single viewer. Each point cloud can be styled, toggled, and navigated independently."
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
            ref="lidarRef"
            position="top-right"
            :options="lidarOptions"
            @load="handleLoad"
            @loaderror="handleError"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
