<script setup lang="ts">
  import type { BattlefieldLayersProps } from '~/types/defense-terrain';
  import { useBattlefieldLayers } from '~/composables/use-battlefield-layers';
  import {
    VLayerDeckglScatterplot,
    VLayerDeckglText,
    VLayerDeckglTrips,
  } from '@geoql/v-maplibre/deck.gl';

  const props = defineProps<BattlefieldLayersProps>();

  const {
    getPath,
    getTimestamps,
    getPathColor,
    getPositionCoords,
    getLabelPositionCoords,
    getPositionColor,
    getCallsign,
  } = useBattlefieldLayers();
</script>

<template>
  <VLayerDeckglTrips
    id="unit-trails"
    :data="props.paths"
    :get-path="getPath"
    :get-timestamps="getTimestamps"
    :get-color="getPathColor"
    :current-time="props.currentTime"
    :trail-length="60"
    :fade-trail="true"
    :width-min-pixels="4"
    :cap-rounded="true"
    :joint-rounded="true"
    :opacity="0.85"
  />
  <VLayerDeckglScatterplot
    id="unit-positions"
    :data="props.positions"
    :get-position="getPositionCoords"
    :get-fill-color="getPositionColor"
    :get-radius="200"
    :radius-min-pixels="6"
    :radius-max-pixels="20"
    :opacity="0.9"
    :stroked="true"
    :get-line-color="[255, 255, 255]"
    :line-width-min-pixels="2"
  />
  <VLayerDeckglText
    id="unit-labels"
    :data="props.positions"
    :get-position="getLabelPositionCoords"
    :get-text="getCallsign"
    :get-size="14"
    :get-color="[255, 255, 255, 230]"
    :get-pixel-offset="[12, 0]"
    get-text-anchor="start"
    get-alignment-baseline="center"
    font-family="monospace"
    :billboard="true"
    :outline-width="3"
    :outline-color="[0, 0, 0, 200]"
    :collision-enabled="true"
    :visible="props.labelsVisible"
  />
</template>
