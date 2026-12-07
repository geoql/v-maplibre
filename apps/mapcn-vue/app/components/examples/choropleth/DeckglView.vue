<script setup lang="ts">
  import {
    VControlLegend,
    VControlNavigation,
    VControlScale,
    VMap,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglGeojson } from '@geoql/v-maplibre/deck.gl';
  import type {
    ChoroplethDeckglViewEmits,
    ChoroplethDeckglViewProps,
  } from '~/types/choropleth';

  defineProps<ChoroplethDeckglViewProps>();
  const emit = defineEmits<ChoroplethDeckglViewEmits>();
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

    <VLayerDeckglGeojson
      id="states-choropleth-deck"
      :data="statesGeoJson"
      :get-fill-color="getDeckFillColor"
      :get-line-color="isDark ? [107, 114, 128, 255] : [55, 65, 81, 255]"
      :get-line-width="1"
      :line-width-min-pixels="0.5"
      :filled="true"
      :stroked="true"
      :pickable="true"
      :auto-highlight="true"
      :highlight-color="[255, 200, 0, 128]"
      @hover="emit('hover', $event)"
    />

    <VControlLegend
      :layer-ids="['states-choropleth-deck']"
      type="table"
      :items="tableLegendItems"
      title="Unemployment Rate (%)"
      position="bottom-left"
      :interactive="false"
    />
  </VMap>
</template>
