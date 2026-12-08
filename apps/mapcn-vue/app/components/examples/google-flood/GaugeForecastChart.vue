<script setup lang="ts">
  import type { GoogleFloodGaugeForecastChartProps } from '~/types/flood';

  const props = defineProps<GoogleFloodGaugeForecastChartProps>();

  const { intervals, overallSeverity, forecastIssuedTime, forecastRangeLabel } =
    useGoogleFloodGaugeForecastChart(props);
</script>

<template>
  <div class="px-3 py-2.5">
    <p
      class="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground"
    >
      Gauge Forecast
    </p>

    <div v-if="loading" class="space-y-2">
      <div class="h-4 w-1/2 animate-pulse rounded bg-muted" />
      <div class="flex gap-1">
        <div
          v-for="i in 6"
          :key="i"
          class="h-8 flex-1 animate-pulse rounded bg-muted"
        />
      </div>
    </div>

    <ExamplesGoogleFloodNoForecast v-else-if="!forecast" :selected="selected" />

    <template v-else>
      <div v-if="intervals.length">
        <div class="mb-2 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="text-xs text-muted-foreground">Overall:</span>
            <ExamplesGoogleFloodSeverityBadge
              :severity="overallSeverity"
              size="sm"
            />
          </div>
          <span
            v-if="forecastIssuedTime"
            class="text-2xs text-muted-foreground/60"
          >
            {{ forecastIssuedTime }}
          </span>
        </div>
        <div class="flex items-end gap-0.5">
          <div
            v-for="interval in intervals"
            :key="interval.startTime"
            class="group relative flex flex-1 flex-col items-center"
          >
            <div
              class="w-full rounded-t-sm transition-opacity hover:opacity-80"
              :style="interval.barStyle"
            />
            <span class="mt-1 text-4xs text-muted-foreground">
              {{ interval.label }}
            </span>
          </div>
        </div>
      </div>

      <div v-else class="rounded-md bg-success/10 p-2.5">
        <div class="flex items-center gap-2">
          <Icon
            name="lucide:shield-check"
            class="size-4 shrink-0 text-success"
          />
          <div>
            <p class="text-xs font-medium text-foreground">
              No flooding expected
            </p>
            <p class="text-2xs text-muted-foreground">
              {{ forecastRangeLabel }}
              <span v-if="forecastIssuedTime">
                · Updated {{ forecastIssuedTime }}</span
              >
            </p>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
