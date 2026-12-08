<script setup lang="ts">
  import type { BattlefieldMapContainerProps } from '~/types/defense-terrain';
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VLayerMaplibreHillshade,
    VSky,
    VTerrain,
  } from '@geoql/v-maplibre';
  import { useBattlefieldMap } from '~/composables/use-battlefield-map';

  const props = defineProps<BattlefieldMapContainerProps>();

  const {
    mapOptions,
    sky,
    demSource,
    hillshadeSource,
    labelsVisible,
    onMapLoaded,
    elevatedPaths,
    publishedTime,
    publishedPositions,
  } = useBattlefieldMap(props);
</script>

<template>
  <div class="relative size-full min-w-0 overflow-hidden">
    <ClientOnly>
      <VMap :options="mapOptions" class="size-full" @loaded="onMapLoaded">
        <VControlNavigation position="top-right" />
        <VControlScale position="bottom-left" />
        <VSky :sky="sky" />
        <VTerrain
          source="battlefield-dem"
          :source-spec="demSource()"
          :exaggeration="1.4"
        />
        <VLayerMaplibreHillshade
          source-id="battlefield-hillshade-dem"
          layer-id="battlefield-hillshade"
          :source="hillshadeSource()"
          :layer="{ paint: { 'hillshade-exaggeration': 0.55 } }"
        />
        <ExamplesBattlefieldLayers
          :paths="elevatedPaths"
          :current-time="publishedTime"
          :positions="publishedPositions"
          :labels-visible="labelsVisible"
        />
      </VMap>
      <template #fallback>
        <div class="size-full bg-muted animate-pulse"></div>
      </template>
    </ClientOnly>
  </div>
</template>
