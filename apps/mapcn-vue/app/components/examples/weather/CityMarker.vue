<script setup lang="ts">
  import type {
    WeatherCityMarkerEmits,
    WeatherCityMarkerProps,
  } from '~/types/weather';

  defineProps<WeatherCityMarkerProps>();
  const emit = defineEmits<WeatherCityMarkerEmits>();
</script>

<template>
  <button
    class="flex cursor-pointer flex-col items-center gap-0.5 rounded-lg border border-border/50 bg-background/90 px-2 py-1 shadow-sm backdrop-blur-sm transition-transform hover:scale-110"
    :class="buttonClass"
    @click="emit('select')"
  >
    <div class="flex items-center gap-1">
      <Icon
        :name="getWeatherIcon(city.current.weather_code)"
        class="size-3.5"
      />
      <span class="text-xs font-semibold" :style="tempStyle">
        {{ Math.round(city.current.temperature_2m) }}°
      </span>
    </div>
    <span
      v-if="aqi"
      class="rounded-sm px-1 text-2xs font-medium leading-tight"
      :style="aqiStyle"
    >
      AQI {{ aqi.us_aqi }}
    </span>
  </button>
</template>
