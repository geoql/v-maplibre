<script setup lang="ts">
  import {
    VControlNavigation,
    VControlScale,
    VLayerMaplibreGeojson,
    VMap,
    VMarker,
    VPopup,
  } from '@geoql/v-maplibre';
  import type {
    ClimateMapContainerEmits,
    ClimateMapContainerProps,
  } from '~/types/climate';

  const props = defineProps<ClimateMapContainerProps>();

  const emit = defineEmits<ClimateMapContainerEmits>();

  const {
    fillSourceSpec,
    outlineSourceSpec,
    fillLayerSpec,
    outlineLayerSpec,
    countryOutlineLayer,
    popupOptions,
    handleMapLoad,
    handleMarkerClick,
    handleMarkerShuffle,
  } = useClimateMapContainer(props, emit);
</script>

<template>
  <VMap
    :key="`${mapOptions.container}-${mapOptions.style}`"
    :options="mapOptions"
    :basemap-labels="!selectedIso"
    class="size-full"
    @loaded="handleMapLoad"
  >
    <VControlNavigation position="bottom-right" />
    <VControlScale position="bottom-left" />

    <!-- Zones fill layer -->
    <VLayerMaplibreGeojson
      v-if="fillSourceSpec"
      source-id="climate-zones"
      layer-id="zones-fill"
      :source="fillSourceSpec"
      :layer="fillLayerSpec"
    />

    <!-- Zones outline -->
    <VLayerMaplibreGeojson
      v-if="outlineSourceSpec"
      source-id="climate-zones-outline"
      layer-id="zones-outline"
      :source="outlineSourceSpec"
      :layer="outlineLayerSpec"
    />

    <!-- Country highlight outline -->
    <VLayerMaplibreGeojson
      v-if="countryOutlineSource"
      source-id="climate-country-outline"
      layer-id="country-highlight-outline"
      :source="{ type: 'geojson', data: countryOutlineSource }"
      :layer="countryOutlineLayer"
    />

    <!-- Region label markers -->
    <VMarker
      v-for="label in regionLabels"
      :key="`${label.klass}-${label.anchor[0]}-${label.anchor[1]}`"
      :coordinates="label.anchor"
    >
      <template #markers="{ setRef }">
        <ExamplesClimateRegionLabel
          :label="label"
          :set-ref="setRef"
          @click="handleMarkerClick(label.klass, $event)"
          @shuffle="handleMarkerShuffle(label.klass, $event)"
        />
      </template>
    </VMarker>

    <!-- Hover popup -->
    <VPopup
      v-if="hoverPopupHtml && hoverPopupLngLat"
      :coordinates="[hoverPopupLngLat.lng, hoverPopupLngLat.lat]"
      :options="popupOptions"
    >
      <div v-html="hoverPopupHtml" />
    </VPopup>
  </VMap>
</template>
