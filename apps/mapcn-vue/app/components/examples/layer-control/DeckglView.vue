<script setup lang="ts">
  import {
    VControlLayer,
    VControlNavigation,
    VControlScale,
    VMap,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglScatterplot } from '@geoql/v-maplibre/deck.gl';
  import type {
    LayerControlDeckglViewProps,
    LayerControlMapViewEmits,
  } from '~/types/layer-control';

  defineProps<LayerControlDeckglViewProps>();
  const emit = defineEmits<LayerControlMapViewEmits>();
</script>

<template>
  <VMap
    :key="`deckgl-${mapKey}`"
    :options="mapOptions"
    class="size-full"
    @loaded="emit('loaded', $event)"
  >
    <VControlNavigation position="top-right" />
    <VControlScale position="bottom-left" />

    <VLayerDeckglScatterplot
      id="scatter-layer"
      :data="scatterData"
      :get-position="getPosition"
      :get-radius="getRadius"
      :get-fill-color="[255, 140, 0, 200]"
      :radius-scale="1"
      :radius-min-pixels="5"
      :radius-max-pixels="100"
    />

    <VControlLayer
      layer-id="scatter-layer"
      title="Cities Layer"
      position="bottom-right"
      :visible="true"
      :opacity="1"
    />
  </VMap>
</template>
