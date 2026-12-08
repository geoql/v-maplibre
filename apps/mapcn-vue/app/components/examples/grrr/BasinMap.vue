<script setup lang="ts">
  import {
    VControlLegend,
    VControlNavigation,
    VControlScale,
    VMap,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglScatterplot } from '@geoql/v-maplibre/deck.gl';
  import type { PickingInfo } from '@deck.gl/core';
  import type {
    GrrrBasin,
    GrrrBasinMapProps,
    GrrrBasinMapEmits,
  } from '~/types/grrr';

  const props = defineProps<GrrrBasinMapProps>();

  const emit = defineEmits<GrrrBasinMapEmits>();

  const {
    mapStyle,
    mapOptions,
    selectedData,
    legendItems,
    getPosition,
    getFillColor,
    getRadius,
  } = useGrrrBasinMap(props);

  function handleClick(info: PickingInfo): void {
    if (info.object) emit('select', info.object as GrrrBasin);
  }
</script>

<template>
  <ClientOnly>
    <VMap :key="mapStyle" :options="mapOptions" class="size-full">
      <VControlNavigation position="top-right" />
      <VControlScale position="bottom-left" />
      <VControlLegend
        :layer-ids="['grrr-basins']"
        position="bottom-right"
        type="category"
        title="2-year flood"
        :items="legendItems"
        :interactive="false"
      />
      <VLayerDeckglScatterplot
        v-if="basins.length > 0"
        id="grrr-basins"
        :data="basins"
        :get-position="getPosition"
        :get-fill-color="getFillColor"
        :get-radius="getRadius"
        radius-units="pixels"
        :pickable="true"
        :auto-highlight="true"
        :highlight-color="[255, 255, 255, 160]"
        @click="handleClick"
      />
      <VLayerDeckglScatterplot
        id="grrr-selected"
        :data="selectedData"
        :get-position="getPosition"
        :get-radius="9"
        radius-units="pixels"
        :filled="false"
        :stroked="true"
        :get-line-color="[255, 255, 255, 255]"
        :line-width-min-pixels="2"
      />
    </VMap>
    <template #fallback>
      <div class="size-full bg-muted/30" />
    </template>
  </ClientOnly>
</template>
