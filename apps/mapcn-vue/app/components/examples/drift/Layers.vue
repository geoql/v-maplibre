<script setup lang="ts">
  import type { DriftLayersProps } from '~/types/maritime-drift';
  import {
    VLayerDeckglPolygon,
    VLayerDeckglTrips,
    VLayerDeckglScatterplot,
    VLayerDeckglPath,
    VLayerDeckglHeatmap,
  } from '@geoql/v-maplibre/deck.gl';

  const props = defineProps<DriftLayersProps>();
  const {
    loopedTime,
    hull,
    hullFill,
    hullLine,
    trailColor,
    particleColor,
    particleRadius,
    datumData,
    heatColorRange,
    getHullPolygon,
    getTripPath,
    getTripTimestamps,
    getParticlePosition,
    getDatumPosition,
    getVectorPath,
    getVectorColor,
  } = useMaritimeDriftLayers(() => props);
</script>

<template>
  <VLayerDeckglPolygon
    id="drift-hull"
    :data="hull"
    :get-polygon="getHullPolygon"
    :get-fill-color="hullFill"
    :get-line-color="hullLine"
    :line-width-min-pixels="2"
  />

  <VLayerDeckglTrips
    id="drift-trails"
    :data="tripData"
    :get-path="getTripPath"
    :get-timestamps="getTripTimestamps"
    :get-color="trailColor"
    :current-time="loopedTime"
    :trail-length="0.4"
    :fade-trail="true"
    :width-min-pixels="1.5"
    :cap-rounded="true"
    :joint-rounded="true"
    :opacity="0.6"
  />

  <VLayerDeckglScatterplot
    id="drift-positions"
    :data="particlePositionData"
    :get-position="getParticlePosition"
    :get-fill-color="particleColor"
    :get-radius="particleRadius"
    radius-units="pixels"
    :opacity="0.85"
  />

  <VLayerDeckglScatterplot
    id="drift-datum"
    :data="datumData"
    :get-position="getDatumPosition"
    :get-fill-color="[0, 255, 180, 255]"
    :get-radius="8"
    radius-units="pixels"
    :stroked="true"
    :get-line-color="[255, 255, 255, 255]"
    :line-width-min-pixels="2"
  />

  <VLayerDeckglPath
    id="drift-vectors"
    :data="vectorData"
    :get-path="getVectorPath"
    :get-color="getVectorColor"
    :width-min-pixels="2"
    :cap-rounded="true"
    :joint-rounded="true"
    :billboard="true"
  />

  <VLayerDeckglHeatmap
    v-if="showHeatmap"
    id="drift-heatmap"
    :data="particlePositionData"
    :get-position="getParticlePosition"
    :radius-pixels="40"
    :intensity="1.2"
    :threshold="0.05"
    :color-range="heatColorRange"
  />
</template>
