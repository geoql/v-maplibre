<script setup lang="ts">
  import type { OceanLayersProps } from '~/types/maritime-ocean';
  import { useOceanLayers } from '~/composables/use-ocean-layers';
  import {
    VLayerDeckglScatterplot,
    VLayerDeckglTrips,
    VLayerDeckglText,
  } from '@geoql/v-maplibre/deck.gl';

  const props = defineProps<OceanLayersProps>();

  const {
    legendLabels,
    getSstPosition,
    getSstColor,
    getTripPath,
    getTripTimestamps,
    getTripColor,
    getLabelPosition,
    getLabelText,
  } = useOceanLayers(props);
</script>

<template>
  <VLayerDeckglScatterplot
    v-if="showSst"
    id="ocean-sst-field"
    :data="oceanGrid"
    :get-position="getSstPosition"
    :get-fill-color="getSstColor"
    :get-radius="11"
    radius-units="pixels"
    :radius-min-pixels="4"
    :radius-max-pixels="40"
    :opacity="sstOpacity"
    :pickable="false"
  />

  <VLayerDeckglTrips
    v-if="showCurrents"
    id="ocean-currents"
    :data="streamlineTrips"
    :get-path="getTripPath"
    :get-timestamps="getTripTimestamps"
    :get-color="getTripColor"
    :current-time="loopedTime"
    :trail-length="20"
    :fade-trail="true"
    :width-min-pixels="2.5"
    :width-max-pixels="6"
    :cap-rounded="true"
    :joint-rounded="true"
    :opacity="0.95"
  />

  <VLayerDeckglText
    id="ocean-sst-labels"
    :data="legendLabels"
    :get-position="getLabelPosition"
    :get-text="getLabelText"
    :get-color="[200, 220, 255, 200]"
    :get-size="11"
    font-family="monospace"
    :font-weight="600"
  />
</template>
