<script setup lang="ts">
  import type { GoogleFloodNoForecastProps } from '~/types/flood';

  defineProps<GoogleFloodNoForecastProps>();
</script>

<template>
  <div v-if="selected" class="py-3 text-center text-xs text-muted-foreground">
    <Icon
      name="lucide:cloud-off"
      class="mb-1 size-5 text-muted-foreground/40"
    />
    <p>No forecast model for this gauge</p>
  </div>

  <div v-else class="py-3 text-center text-xs text-muted-foreground">
    <Icon
      name="lucide:bar-chart-2"
      class="mb-1 size-6 text-muted-foreground/40"
    />
    <p>Select a gauge to view forecast</p>
  </div>
</template>
