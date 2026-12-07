<script setup lang="ts">
  import {
    VControlLegend,
    VControlNavigation,
    VControlScale,
    VMap,
  } from '@geoql/v-maplibre';
  import {
    VLayerDeckglIcon,
    VLayerDeckglPath,
    VLayerDeckglScatterplot,
  } from '@geoql/v-maplibre/deck.gl';
  import type {
    ActransitMapContainerEmits,
    ActransitMapContainerProps,
  } from '~/types/actransit';

  defineProps<ActransitMapContainerProps>();
  const emit = defineEmits<ActransitMapContainerEmits>();
</script>

<template>
  <VMap
    :key="mapKey"
    :options="mapOptions"
    class="size-full"
    @loaded="emit('loaded', $event)"
  >
    <VControlNavigation position="top-right" />
    <VControlScale position="bottom-left" />
    <VLayerDeckglPath
      v-if="selectedTrail"
      id="selected-trail"
      :data="[selectedTrail]"
      :get-path="getTrailPath"
      :get-color="
        () => [255, 102, 102, 140] as [number, number, number, number]
      "
      :get-width="3"
      :width-min-pixels="2"
      :cap-rounded="true"
      :joint-rounded="true"
    />
    <VLayerDeckglPath
      id="bus-trails"
      :data="trails"
      :get-path="getTrailPath"
      :get-color="getTrailColor"
      :get-width="getTrailWidth"
      :width-min-pixels="1"
      :cap-rounded="true"
      :joint-rounded="true"
      :opacity="0.6"
    />
    <VLayerDeckglIcon
      v-if="busIconAtlas"
      id="buses"
      :data="buses"
      :get-position="getBusPosition"
      :get-size="getBusSize"
      :get-angle="getBusAngle"
      :icon-atlas="busIconAtlas"
      :icon-mapping="busIconMapping"
      :get-icon="() => 'bus'"
      size-units="meters"
      :size-min-pixels="12"
      :size-max-pixels="64"
      :billboard="false"
      :pickable="true"
      @click="emit('busClick', $event)"
    />

    <VControlLegend
      :layer-ids="['buses', 'bus-trails', 'stops']"
      position="bottom-left"
      type="category"
      title="Transit Features"
      :items="transitLegendItems"
      :interactive="false"
    />

    <!-- Bus stops - visible at higher zoom levels -->
    <VLayerDeckglScatterplot
      v-if="showStops"
      id="stops"
      :data="stops"
      :get-position="getStopPosition"
      :get-fill-color="getStopColor"
      :get-radius="6"
      :radius-min-pixels="4"
      :radius-max-pixels="12"
      :pickable="true"
      :stroked="true"
      :get-line-color="() => [255, 255, 255, 255]"
      :line-width-min-pixels="1"
      @click="emit('stopClick', $event)"
    />
  </VMap>
</template>
