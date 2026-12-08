<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
    VPopup,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglScatterplot } from '@geoql/v-maplibre/deck.gl';
  import type {
    PromapMapContainerEmits,
    PromapMapContainerProps,
  } from '~/types/promap';

  const props = defineProps<PromapMapContainerProps>();

  const emit = defineEmits<PromapMapContainerEmits>();

  const {
    mapOptions,
    hoveredLngLat,
    legendTitle,
    legendItems,
    getPosition,
    getRadius,
    getFillColor,
    flyTo,
    handleMapLoad,
    handleHover,
  } = usePromapMapContainer(props, emit);

  defineExpose({ flyTo });
</script>

<template>
  <ClientOnly>
    <VMap
      :key="mapStyle"
      :options="mapOptions"
      class="size-full"
      @loaded="handleMapLoad"
    >
      <VControlNavigation position="top-right" />
      <VControlScale position="bottom-left" />
      <VControlLegend
        :layer-ids="['promap-bubbles']"
        type="category"
        :items="legendItems"
        :title="legendTitle"
        position="bottom-left"
        :interactive="false"
      />

      <VLayerDeckglScatterplot
        id="promap-bubbles"
        :data="renderPoints"
        :get-position="getPosition"
        :get-radius="getRadius"
        :get-fill-color="getFillColor"
        :radius-min-pixels="2"
        :radius-max-pixels="40"
        :opacity="0.85"
        :pickable="true"
        :auto-highlight="true"
        :highlight-color="[255, 255, 255, 100]"
        :radius-scale="1"
        :anti-aliasing="true"
        @hover="handleHover"
      />

      <!-- Hover popup -->
      <VPopup
        v-if="hoveredZip && hoveredLngLat"
        :coordinates="hoveredLngLat"
        :options="{
          closeButton: false,
          closeOnClick: false,
          offset: 12,
          className: 'promap-hover-popup',
        }"
      >
        <ExamplesPromapHoverPopup :zip="hoveredZip" :view-mode="viewMode" />
      </VPopup>
    </VMap>
    <template #fallback>
      <div class="size-full animate-pulse bg-muted"></div>
    </template>
  </ClientOnly>
</template>
