<script setup lang="ts">
  import {
    VControlNavigation,
    VControlScale,
    VControlLegend,
    VMap,
    VPopup,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglScatterplot } from '@geoql/v-maplibre/deck.gl';
  import type { GoogleFloodMapEmits, GoogleFloodMapProps } from '~/types/flood';

  const props = defineProps<GoogleFloodMapProps>();

  const emit = defineEmits<GoogleFloodMapEmits>();

  const {
    mapStyle,
    mapOptions,
    rawMarkers,
    legendItems,
    popupOptions,
    getPosition,
    getFillColor,
    getRadius,
    handleMapClick,
    handleLayerClick,
    handleLayerHover,
    handlePopupClose,
  } = useGoogleFloodMap(props, emit);
</script>

<template>
  <ClientOnly>
    <VMap
      :key="mapStyle"
      :options="mapOptions"
      class="size-full"
      @click="handleMapClick"
    >
      <VControlNavigation position="top-right" />
      <VControlScale position="bottom-left" />
      <VControlLegend
        :layer-ids="['flood-gauges']"
        position="bottom-right"
        type="category"
        title="Severity"
        :items="legendItems"
        :interactive="false"
      />

      <ExamplesGoogleFloodInundationLayer :polygons="polygons" />

      <VLayerDeckglScatterplot
        v-if="rawMarkers.length > 0"
        id="flood-gauges"
        :data="rawMarkers"
        :get-position="getPosition"
        :get-fill-color="getFillColor"
        :get-radius="getRadius"
        :radius-min-pixels="5"
        :radius-max-pixels="30"
        :opacity="0.9"
        :pickable="true"
        :stroked="true"
        :get-line-color="[255, 255, 255, 80]"
        :line-width-min-pixels="1"
        :antialiasing="true"
        :auto-highlight="true"
        :highlight-color="[255, 255, 255, 100]"
        @click="handleLayerClick"
        @hover="handleLayerHover"
      />

      <VPopup
        v-if="selectedGauge"
        :coordinates="selectedGauge.coordinates"
        :options="popupOptions"
        @close="handlePopupClose"
      >
        <ExamplesGoogleFloodGaugePopup :gauge="selectedGauge" />
      </VPopup>
    </VMap>
    <template #fallback>
      <div class="size-full bg-muted/30" />
    </template>
  </ClientOnly>
</template>
