<script setup lang="ts">
  import type {
    WindMapContainerEmits,
    WindMapContainerProps,
  } from '~/types/wind';
  import type { Map } from 'maplibre-gl';
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerWindParticle } from '@geoql/v-maplibre/wind';

  defineProps<WindMapContainerProps>();

  const emit = defineEmits<WindMapContainerEmits>();

  const { mapStyle, mapOptions, legendItems } = useWindMapContainer();

  function handleMapLoad(map: Map): void {
    emit('load', map);
  }

  function handleWindLoaded(): void {
    emit('windLoaded');
  }

  function handleWindError(err: Error): void {
    emit('windError', err);
  }
</script>

<template>
  <div class="relative size-full min-w-0 overflow-hidden">
    <ClientOnly>
      <ExamplesWindOverlays
        :is-loading="isLoading"
        :empty="windData.length === 0"
        :error="error"
        :last-updated="lastUpdated"
        @refresh="emit('refresh')"
      />

      <VMap
        :key="mapStyle"
        :options="mapOptions"
        class="size-full"
        @loaded="handleMapLoad"
      >
        <VLayerWindParticle
          v-if="windData.length > 0"
          id="wind-particles"
          :wind-data="windData"
          :num-particles="numParticles"
          :max-age="maxAge"
          :speed-factor="speedFactor"
          :color-ramp="colorRamp"
          :speed-range="speedRange"
          :width="lineWidth"
          @loaded="handleWindLoaded"
          @error="handleWindError"
        />
        <VControlNavigation position="top-right" />
        <VControlScale position="bottom-left" />
        <VControlLegend
          :layer-ids="['wind-particles']"
          position="bottom-left"
          type="gradient"
          title="Wind Speed"
          :items="legendItems"
          :interactive="false"
        />
      </VMap>
    </ClientOnly>
  </div>
</template>
