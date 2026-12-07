<script setup lang="ts">
  import type { GeoarrowMixedLayersProps } from '~/types/geoarrow';
  import {
    VLayerDeckglGeoArrowScatterplot,
    VLayerDeckglGeoArrowPath,
    VLayerDeckglGeoArrowPolygon,
  } from '@geoql/v-maplibre/deck.gl';

  const props = defineProps<GeoarrowMixedLayersProps>();

  const polyFillColor = computed<[number, number, number, number]>(() => [
    255,
    107,
    107,
    props.polyOpacity[0] ?? 150,
  ]);
</script>

<template>
  <VLayerDeckglGeoArrowPolygon
    id="geoarrow-mixed-polys"
    :data="props.polygonsTable"
    :get-fill-color="polyFillColor"
  />

  <VLayerDeckglGeoArrowPath
    id="geoarrow-mixed-lines"
    :data="props.linesTable"
    :get-color="[255, 215, 0, 220]"
    :get-width="2"
    width-units="pixels"
    :width-scale="props.lineWidth[0]"
    :width-min-pixels="1"
  />

  <VLayerDeckglGeoArrowScatterplot
    id="geoarrow-mixed-points"
    :data="props.pointsTable"
    :get-fill-color="[72, 209, 204, 220]"
    :get-radius="props.pointSize[0] ?? 8"
    radius-units="pixels"
    :radius-min-pixels="2"
  />
</template>
