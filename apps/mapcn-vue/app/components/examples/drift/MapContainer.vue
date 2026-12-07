<script setup lang="ts">
  import type { DriftMapContainerProps } from '~/types/maritime-drift';
  import { VMap, VControlNavigation, VControlScale } from '@geoql/v-maplibre';

  defineProps<DriftMapContainerProps>();

  const mapId = useId();
  const { mapStyle } = useMapStyle();

  const mapOptions = computed(() => ({
    container: `drift-${mapId}`,
    style: mapStyle.value,
    center: [73.5, 15.5] as [number, number],
    zoom: 7,
    pitch: 0,
    bearing: 0,
  }));
</script>

<template>
  <div class="relative size-full min-w-0 overflow-hidden">
    <ClientOnly>
      <VMap :key="mapStyle" :options="mapOptions" class="size-full">
        <VControlNavigation position="top-right" />
        <VControlScale position="bottom-left" />
        <ExamplesDriftLayers
          :particle-position-data="particlePositionData"
          :trip-data="tripData"
          :probability-hull="probabilityHull"
          :vector-data="vectorData"
          :datum-lng="datumLng"
          :datum-lat="datumLat"
          :mode="mode"
          :current-time="currentTime"
          :show-heatmap="showHeatmap"
        />
      </VMap>
      <template #fallback>
        <div class="size-full bg-muted animate-pulse"></div>
      </template>
    </ClientOnly>
  </div>
</template>
