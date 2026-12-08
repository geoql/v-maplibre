<script setup lang="ts">
  import type {
    WeatherOverlaysEmits,
    WeatherOverlaysProps,
  } from '~/types/weather';

  defineProps<WeatherOverlaysProps>();
  const emit = defineEmits<WeatherOverlaysEmits>();
</script>

<template>
  <div
    v-if="isLoading && empty"
    class="absolute inset-0 z-10 flex items-center justify-center bg-muted"
  >
    <div class="flex items-center gap-2 text-muted-foreground">
      <Icon name="lucide:loader-2" class="size-5 animate-spin" />
      <span>Fetching weather data...</span>
    </div>
  </div>

  <div
    v-if="error"
    class="absolute inset-0 z-10 flex items-center justify-center bg-muted"
  >
    <div class="text-center text-destructive">
      <Icon name="lucide:alert-circle" class="mx-auto mb-2 size-8" />
      <p>{{ error }}</p>
    </div>
  </div>

  <div
    v-if="lastUpdated"
    class="absolute bottom-2 right-2 z-10 rounded-sm bg-background/80 px-2 py-1 text-xs text-muted-foreground backdrop-blur-sm"
  >
    <div class="flex items-center gap-2">
      <span>Updated: {{ lastUpdated.toLocaleTimeString() }}</span>
      <button
        class="hover:text-foreground"
        title="Refresh"
        @click="emit('refresh')"
      >
        <Icon
          name="lucide:refresh-cw"
          class="size-3"
          :class="{ 'animate-spin': isLoading }"
        />
      </button>
    </div>
  </div>
</template>
