<script setup lang="ts">
  import type { ChoroplethHoverCardProps } from '~/types/choropleth';

  defineProps<ChoroplethHoverCardProps>();
</script>

<template>
  <div
    class="absolute top-4 right-4 z-10 rounded-lg border bg-background/95 px-3 py-2 shadow-lg backdrop-blur-sm"
  >
    <p class="text-sm font-medium">
      {{ state.name }}
    </p>
    <p class="text-xs text-muted-foreground">
      Unemployment: {{ state.rate.toFixed(1) }}%
    </p>
  </div>
</template>
