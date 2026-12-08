<script setup lang="ts">
  import {
    VControlLegend,
    VControlNavigation,
    VControlScale,
    VMap,
    VMarker,
  } from '@geoql/v-maplibre';
  import type {
    WeatherMapContainerEmits,
    WeatherMapContainerProps,
  } from '~/types/weather';

  const props = defineProps<WeatherMapContainerProps>();

  const emit = defineEmits<WeatherMapContainerEmits>();

  const {
    mapRef,
    mapStyle,
    mapOptions,
    cityMarkers,
    getMarkerButtonClass,
    wrapMarkerRef,
    temperatureLegend,
    aqiLegendItems,
    handleMapLoad,
    handleMarkerClick,
  } = useWeatherMapContainer(props, (city) => emit('selectCity', city));
</script>

<template>
  <div class="relative size-full min-w-0 overflow-hidden">
    <ClientOnly>
      <ExamplesWeatherOverlays
        :is-loading="isLoading"
        :empty="citiesWeather.length === 0"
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
        <VMarker
          v-for="marker in cityMarkers"
          :key="marker.city.name"
          :coordinates="marker.coordinates"
        >
          <template #markers="{ setRef }">
            <div :ref="wrapMarkerRef(setRef)">
              <ExamplesWeatherCityMarker
                :city="marker.city"
                :temp-style="marker.tempStyle"
                :aqi="marker.aqi"
                :aqi-style="marker.aqiStyle"
                :button-class="getMarkerButtonClass(marker.city)"
                :get-weather-icon="getWeatherIcon"
                @select="handleMarkerClick(marker.city)"
              />
            </div>
          </template>
        </VMarker>
        <VControlNavigation position="top-right" />
        <VControlScale position="bottom-left" />
        <VControlLegend
          :layer-ids="[]"
          type="gradient"
          :items="[temperatureLegend]"
          title="Temperature"
          position="bottom-left"
          :interactive="false"
        />
        <VControlLegend
          :layer-ids="[]"
          type="category"
          :items="aqiLegendItems"
          title="AQI (US EPA)"
          position="bottom-left"
          :interactive="false"
        />
      </VMap>
      <template #fallback>
        <div class="size-full bg-muted animate-pulse"></div>
      </template>
    </ClientOnly>
  </div>
</template>
