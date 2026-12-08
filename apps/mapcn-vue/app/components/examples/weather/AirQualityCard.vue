<script setup lang="ts">
  import type { WeatherAirQualityCardProps } from '~/types/weather';

  defineProps<WeatherAirQualityCardProps>();
</script>

<template>
  <div class="rounded-lg border border-border bg-card p-4">
    <div class="mb-2 flex items-center justify-between">
      <h4 class="text-xs font-semibold text-muted-foreground">Air Quality</h4>
      <span
        class="rounded-full px-2 py-0.5 text-2xs font-semibold"
        :style="{
          backgroundColor: getAqiLevel(airQuality.us_aqi).color + '20',
          color: getAqiLevel(airQuality.us_aqi).color,
        }"
      >
        {{ getAqiLevel(airQuality.us_aqi).label }}
      </span>
    </div>
    <div class="mb-3 flex items-baseline gap-2">
      <span
        class="text-2xl font-bold"
        :style="{ color: getAqiLevel(airQuality.us_aqi).color }"
      >
        {{ airQuality.us_aqi }}
      </span>
      <span class="text-xs text-muted-foreground">US AQI</span>
    </div>
    <!-- AQI bar -->
    <div class="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <div
        class="h-full rounded-full transition-all duration-500"
        :style="{
          width: `${Math.min((airQuality.us_aqi / 300) * 100, 100)}%`,
          backgroundColor: getAqiLevel(airQuality.us_aqi).color,
        }"
      ></div>
    </div>
    <div class="grid grid-cols-2 gap-2">
      <div class="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span class="size-1.5 rounded-full bg-warning"></span>
        <span>PM2.5: {{ airQuality.pm2_5.toFixed(1) }} µg/m³</span>
      </div>
      <div class="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span class="size-1.5 rounded-full bg-warning"></span>
        <span>PM10: {{ airQuality.pm10.toFixed(1) }} µg/m³</span>
      </div>
    </div>
  </div>
</template>
