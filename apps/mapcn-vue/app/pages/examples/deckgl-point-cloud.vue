<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglPointCloud } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Point Cloud Layer (deck.gl) - mapcn-vue Examples',
    description: 'Render point cloud data on the map.',
  });

  defineOgImage('SiteDoc', {
    title: 'Point Cloud Layer (deck.gl)',
    description: 'Render point cloud data on the map.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `point-cloud-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.78] as [number, number],
    zoom: 15,
    pitch: 60,
    bearing: -17,
  }));

  const {
    pointCloudData,
    legendItems,
    getPosition,
    getColor,
    getNormal,
    codeExample,
  } = useDeckglPointCloudExample();
</script>

<template>
  <ComponentDemo
    title="Point Cloud Layer (deck.gl)"
    description="Visualize 3D point cloud data from LiDAR, photogrammetry, or other sources."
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
          <VLayerDeckglPointCloud
            id="point-cloud-layer"
            :data="pointCloudData"
            :get-position="getPosition"
            :get-color="getColor"
            :get-normal="getNormal"
            :point-size="3"
            size-units="pixels"
            :pickable="true"
          />
          <VControlLegend
            position="bottom-left"
            type="gradient"
            title="Elevation"
            :layer-ids="['point-cloud-layer']"
            :items="legendItems"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
