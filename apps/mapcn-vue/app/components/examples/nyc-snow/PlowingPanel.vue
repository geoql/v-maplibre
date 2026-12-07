<script setup lang="ts">
  import type {
    NycSnowPlowingPanelEmits,
    NycSnowPlowingPanelProps,
  } from '~/types/nyc-snow';

  defineProps<NycSnowPlowingPanelProps>();

  const emit = defineEmits<NycSnowPlowingPanelEmits>();
</script>

<template>
  <MapPanel title="NYC Snow Plowing">
    <ExamplesNycSnowControlPanel
      :borough="borough"
      :snowfall-rate="snowfallRate"
      :street-count="streetCount"
      :total-snow24h="totalSnow24h"
      :loading="loading"
      :error="error"
      @update:borough="emit('update:borough', $event)"
      @update:snowfall-rate="emit('update:snowfallRate', $event)"
    />

    <div
      v-if="loading"
      class="absolute inset-0 flex items-center justify-center rounded-lg bg-background/80"
    >
      <div class="flex items-center gap-2 text-sm">
        <Icon name="lucide:loader-2" class="size-4 animate-spin" />
        <span>Loading...</span>
      </div>
    </div>
  </MapPanel>
</template>
