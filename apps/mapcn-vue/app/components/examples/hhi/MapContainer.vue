<script setup lang="ts">
  import {
    VControlLegend,
    VControlNavigation,
    VControlScale,
    VLayerMaplibreVector,
    VMap,
    VPopup,
  } from '@geoql/v-maplibre';
  import type { HhiMapContainerEmits, HhiMapContainerProps } from '~/types/hhi';

  defineProps<HhiMapContainerProps>();
  const emit = defineEmits<HhiMapContainerEmits>();
</script>

<template>
  <VMap
    :key="mapKey"
    :options="mapOptions"
    :support-pmtiles="true"
    class="size-full"
  >
    <VControlNavigation position="top-right" />
    <VControlScale position="bottom-left" />
    <VLayerMaplibreVector
      source-id="hhi-tracts"
      layer-id="hhi-fill"
      :source="hhiSource"
      :layer="hhiLayer"
      @mousemove="emit('tractHover', $event)"
      @mouseleave="emit('tractLeave')"
    />
    <VControlLegend
      :layer-ids="['hhi-fill']"
      type="gradient"
      title="Market Concentration"
      position="bottom-left"
      :items="legendItems"
      :interactive="false"
    />
    <VPopup
      v-if="popupVisible && hoveredHhi !== null"
      :coordinates="popupLngLat"
      :options="popupOptions"
    >
      <span class="hhi-popup-label">HHI: {{ hoveredHhi.toFixed(3) }}</span>
    </VPopup>
  </VMap>
</template>

<style>
  .hhi-hover-popup .maplibregl-popup-content {
    background: #1a1a1a;
    color: #ffffff;
    border-radius: 6px;
    padding: 6px 12px;
    box-shadow: 0 4px 12px rgb(0 0 0 / 0.4);
  }

  .hhi-hover-popup.maplibregl-popup-anchor-bottom .maplibregl-popup-tip {
    border-top-color: #1a1a1a;
  }

  .hhi-hover-popup.maplibregl-popup-anchor-top .maplibregl-popup-tip {
    border-bottom-color: #1a1a1a;
  }

  .hhi-hover-popup.maplibregl-popup-anchor-left .maplibregl-popup-tip {
    border-right-color: #1a1a1a;
  }

  .hhi-hover-popup.maplibregl-popup-anchor-right .maplibregl-popup-tip {
    border-left-color: #1a1a1a;
  }

  .hhi-popup-label {
    font-size: 14px;
    font-weight: 600;
    white-space: nowrap;
  }
</style>
