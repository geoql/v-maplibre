<script setup lang="ts">
  import type { ChokepointsLayersProps } from '~/types/maritime-chokepoints';
  import { useChokepointsLayers } from '~/composables/use-chokepoints-layers';
  import {
    VLayerDeckglHexagon,
    VLayerDeckglPath,
    VLayerDeckglScatterplot,
    VLayerDeckglText,
  } from '@geoql/v-maplibre/deck.gl';

  const props = defineProps<ChokepointsLayersProps>();

  const {
    colorRange,
    lane,
    getStsColor,
    getStsLineColor,
    getVesselPosition,
    getStsPosition,
    getLanePath,
    getStsText,
    getStsLabelPosition,
  } = useChokepointsLayers(props);
</script>

<template>
  <VLayerDeckglHexagon
    id="chokepoints-hex"
    :data="vesselPositions"
    :get-position="getVesselPosition"
    :extruded="true"
    :radius="hexagonRadius"
    :elevation-scale="elevationScale"
    :elevation-range="[0, 3000]"
    :color-range="colorRange"
    :coverage="0.88"
    :opacity="0.85"
    :lower-percentile="8"
    :elevation-lower-percentile="8"
  />

  <VLayerDeckglPath
    id="chokepoints-lane"
    :data="lane"
    :get-path="getLanePath"
    :get-color="[0, 160, 255, 140]"
    :width-min-pixels="3"
  />

  <VLayerDeckglScatterplot
    v-if="showSts"
    id="chokepoints-sts-ring"
    :data="stsEventData"
    :get-position="getStsPosition"
    :get-radius="1200"
    :get-fill-color="getStsColor"
    :get-line-color="getStsLineColor"
    :line-width-min-pixels="2"
    :stroked="true"
    :filled="true"
    radius-units="meters"
    :opacity="0.9"
  />

  <VLayerDeckglText
    v-if="showSts"
    id="chokepoints-sts-label"
    :data="stsEventData"
    :get-position="getStsLabelPosition"
    :get-text="getStsText"
    :get-color="[255, 200, 80, 220]"
    :get-size="13"
    font-family="monospace"
    :font-weight="700"
    :outline-width="2"
    :outline-color="[0, 0, 0, 180]"
    :billboard="true"
  />
</template>
