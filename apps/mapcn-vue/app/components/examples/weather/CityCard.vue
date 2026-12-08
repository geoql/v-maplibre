<script setup lang="ts">
  import type {
    WeatherCityCardEmits,
    WeatherCityCardProps,
  } from '~/types/weather';

  const props = defineProps<WeatherCityCardProps>();

  const emit = defineEmits<WeatherCityCardEmits>();

  const { forecastDays } = useWeatherCityCard(props);
</script>

<template>
  <div class="space-y-4 p-4">
    <!-- Header -->
    <div class="flex items-start justify-between">
      <div>
        <h3 class="text-lg font-bold">{{ city.name }}</h3>
        <p class="text-xs text-muted-foreground">{{ city.country }}</p>
      </div>
      <button
        class="rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        @click="emit('close')"
      >
        <Icon name="lucide:x" class="size-4" />
      </button>
    </div>

    <!-- Current conditions -->
    <div class="rounded-lg border border-border bg-card p-4">
      <div class="flex items-center gap-3">
        <Icon
          :name="props.getWeatherIcon(city.current.weather_code)"
          class="size-10"
          :style="{
            color: props.getTemperatureColor(city.current.temperature_2m),
          }"
        />
        <div>
          <p
            class="text-3xl font-bold"
            :style="{
              color: props.getTemperatureColor(city.current.temperature_2m),
            }"
          >
            {{ Math.round(city.current.temperature_2m) }}°C
          </p>
          <p class="text-sm text-muted-foreground">
            {{ props.getWeatherDescription(city.current.weather_code) }}
          </p>
        </div>
      </div>

      <div class="mt-3 grid grid-cols-2 gap-2">
        <div
          class="flex items-center gap-1.5 text-xs font-medium text-foreground"
        >
          <Icon name="lucide:thermometer" class="size-3.5" />
          <span
            >Feels {{ Math.round(city.current.apparent_temperature) }}°</span
          >
        </div>
        <div class="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Icon name="lucide:droplets" class="size-3.5" />
          <span>{{ city.current.relative_humidity_2m }}%</span>
        </div>
        <div class="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Icon name="lucide:wind" class="size-3.5" />
          <span>{{ Math.round(city.current.wind_speed_10m) }} km/h</span>
        </div>
        <div class="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Icon name="lucide:compass" class="size-3.5" />
          <span>{{ Math.round(city.current.wind_direction_10m) }}°</span>
        </div>
      </div>
    </div>

    <ExamplesWeatherAirQualityCard
      v-if="airQuality"
      :air-quality="airQuality"
      :get-aqi-level="getAqiLevel"
    />

    <ExamplesWeatherForecastList
      :forecast="forecast"
      :is-forecast-loading="isForecastLoading"
      :forecast-days="forecastDays"
    />
  </div>
</template>
