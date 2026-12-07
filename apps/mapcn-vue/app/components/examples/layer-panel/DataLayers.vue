<script setup lang="ts">
  import {
    VLayerMaplibreCustom,
    VLayerMaplibreGeojson,
  } from '@geoql/v-maplibre';
  import type { LayerSpecification } from 'maplibre-gl';
  import type { LayerPanelDataLayersProps } from '~/types/layer-panel';

  const props = defineProps<LayerPanelDataLayersProps>();

  const outlineSource = computed(
    () => ({ type: 'geojson', data: props.outline }) as const,
  );
  const citiesSource = computed(
    () => ({ type: 'geojson', data: props.cities }) as const,
  );

  // Data colours for the map, not UI chrome.
  const outlineLayer: LayerSpecification = {
    id: 'field-outline',
    type: 'line',
    source: 'layer-panel-outline',
    paint: { 'line-color': 'rgb(213 62 79)', 'line-width': 2 },
  };
  const citiesLayer: LayerSpecification = {
    id: 'cities',
    type: 'circle',
    source: 'layer-panel-cities',
    paint: {
      'circle-radius': 6,
      'circle-color': 'rgb(17 24 39)',
      'circle-stroke-color': 'rgb(255 255 255)',
      'circle-stroke-width': 2,
    },
  };
</script>

<template>
  <VLayerMaplibreCustom :layer="customLayer" before="field-outline" />
  <VLayerMaplibreGeojson
    source-id="layer-panel-outline"
    layer-id="field-outline"
    :source="outlineSource"
    :layer="outlineLayer"
  />
  <VLayerMaplibreGeojson
    source-id="layer-panel-cities"
    layer-id="cities"
    :source="citiesSource"
    :layer="citiesLayer"
  />
</template>
