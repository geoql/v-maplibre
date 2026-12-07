<script setup lang="ts">
  import {
    VControlLegend,
    VControlNavigation,
    VControlScale,
    VMap,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglScatterplot } from '@geoql/v-maplibre/deck.gl';
  import { VLayerStarfield } from '@geoql/v-maplibre/starfield';
  import type {
    EarthquakeGlobeMapContainerEmits,
    EarthquakeGlobeMapContainerProps,
  } from '~/types/earthquake';

  defineProps<EarthquakeGlobeMapContainerProps>();
  const emit = defineEmits<EarthquakeGlobeMapContainerEmits>();
</script>

<template>
  <VMap :options="mapOptions" class="size-full">
    <VLayerStarfield
      galaxy-texture-url="/milkyway.jpg"
      :star-count="5000"
      :star-size="2.5"
      :sun-enabled="true"
      :sun-azimuth="sunAzimuth"
      :sun-altitude="sunAltitude"
      :fade-altitude="localSunAltitude"
      before="satellite"
    />
    <VControlNavigation position="top-right" />
    <VControlScale position="bottom-left" />
    <VControlLegend
      :layer-ids="['earthquakes']"
      position="bottom-left"
      type="category"
      title="Magnitude"
      :items="legendItems"
      :interactive="false"
    />
    <VLayerDeckglScatterplot
      v-if="!loading && earthquakeData.length"
      id="earthquakes"
      :data="earthquakeData"
      :get-position="getPosition"
      :get-radius="getRadius"
      :get-fill-color="getFillColor"
      :radius-min-pixels="4"
      :radius-max-pixels="45"
      :opacity="0.9"
      :pickable="true"
      :antialiasing="true"
      @click="emit('quakeClick', $event)"
    />
  </VMap>
</template>
