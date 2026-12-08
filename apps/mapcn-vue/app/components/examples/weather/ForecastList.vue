<script setup lang="ts">
  import type { WeatherForecastListProps } from '~/types/weather';

  defineProps<WeatherForecastListProps>();
</script>

<template>
  <div v-if="isForecastLoading" class="flex items-center justify-center py-4">
    <Icon
      name="lucide:loader-2"
      class="size-5 animate-spin text-muted-foreground"
    />
  </div>
  <div v-else-if="forecast" class="space-y-2">
    <h4 class="text-xs font-semibold text-muted-foreground">7-Day Forecast</h4>
    <div class="space-y-1">
      <div
        v-for="entry in forecastDays"
        :key="entry.day"
        class="flex items-center justify-between rounded-md px-2 py-1.5 text-xs transition-colors hover:bg-accent/50"
      >
        <span class="w-8 font-medium">{{ entry.dayName }}</span>
        <Icon :name="entry.icon" class="size-4" />
        <div class="flex items-center gap-1">
          <span class="font-semibold" :style="entry.maxStyle">
            {{ entry.maxTemp }}°
          </span>
          <span class="text-muted-foreground"> {{ entry.minTemp }}° </span>
        </div>
      </div>
    </div>
  </div>
</template>
