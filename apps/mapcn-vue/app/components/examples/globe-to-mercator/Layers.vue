<script setup lang="ts">
  import {
    VLayerDeckglColumn,
    VLayerDeckglScatterplot,
  } from '@geoql/v-maplibre/deck.gl';
  import type { GlobeToMercatorLayersProps } from '~/types/globe-to-mercator';

  const props = defineProps<GlobeToMercatorLayersProps>();

  const {
    getCityPosition,
    getCityRadius,
    getDistrictPosition,
    getDistrictElevation,
    getDistrictColor,
  } = useGlobeToMercatorLayers();
</script>

<template>
  <VLayerDeckglColumn
    id="districts"
    :data="props.districts"
    :get-position="getDistrictPosition"
    :get-elevation="getDistrictElevation"
    :get-fill-color="getDistrictColor"
    :radius="110"
    :disk-resolution="8"
    :extruded="true"
    :pickable="false"
  />
  <VLayerDeckglScatterplot
    id="cities"
    :data="props.cities"
    :get-position="getCityPosition"
    :get-radius="getCityRadius"
    :get-fill-color="[70, 140, 255, 235]"
    :get-line-color="[255, 255, 255, 255]"
    radius-units="pixels"
    :billboard="true"
    :stroked="true"
    :line-width-min-pixels="1.5"
    :pickable="false"
  />
</template>
