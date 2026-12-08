<script setup lang="ts">
  import type { AisGlobeLayersProps } from '~/types/maritime-ais';
  import { useAisGlobeLayers } from '~/composables/use-ais-globe-layers';
  import {
    VLayerDeckglScatterplot,
    VLayerDeckglArc,
  } from '@geoql/v-maplibre/deck.gl';

  const props = defineProps<AisGlobeLayersProps>();

  const {
    positionData,
    darkData,
    wakeData,
    getVesselPosition,
    getVesselFillColor,
    getVesselRadius,
    getWakeSource,
    getWakeTarget,
    getWakeSourceColor,
    getWakeTargetColor,
  } = useAisGlobeLayers(props);
</script>

<template>
  <VLayerDeckglArc
    id="ais-trails"
    :data="wakeData"
    :get-source-position="getWakeSource"
    :get-target-position="getWakeTarget"
    :get-source-color="getWakeSourceColor"
    :get-target-color="getWakeTargetColor"
    :get-width="2"
    :get-height="0"
    :num-segments="2"
    width-units="pixels"
    :width-min-pixels="1.5"
  />

  <VLayerDeckglScatterplot
    id="ais-positions"
    :data="positionData"
    :get-position="getVesselPosition"
    :get-fill-color="getVesselFillColor"
    :get-radius="getVesselRadius"
    radius-units="pixels"
    :radius-min-pixels="2"
    :radius-max-pixels="5"
    :stroked="false"
  />

  <VLayerDeckglScatterplot
    id="ais-dark-positions"
    :data="darkData"
    :get-position="getVesselPosition"
    :get-fill-color="[255, 60, 50, 255]"
    :get-radius="4"
    radius-units="pixels"
    :radius-min-pixels="3"
    :radius-max-pixels="6"
    :stroked="false"
  />

  <VLayerDeckglScatterplot
    id="ais-dark-ring"
    :data="darkData"
    :get-position="getVesselPosition"
    :get-radius="9"
    radius-units="pixels"
    :radius-min-pixels="8"
    :radius-max-pixels="11"
    :stroked="true"
    :get-line-color="[255, 50, 45, 255]"
    :line-width-min-pixels="1.5"
    :filled="false"
    :pickable="false"
  />
</template>
