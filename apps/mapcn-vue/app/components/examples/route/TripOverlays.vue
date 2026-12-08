<script setup lang="ts">
  import type {
    RouteTripOverlaysEmits,
    RouteTripOverlaysProps,
  } from '~/types/route';

  defineProps<RouteTripOverlaysProps>();
  const emit = defineEmits<RouteTripOverlaysEmits>();
</script>

<template>
  <!-- The map stays mounted while the itinerary loads — the loader is an
       overlay, not a replacement, so the canvas is never missing. -->
  <div
    v-if="loading"
    class="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
  >
    <div
      class="flex items-center gap-3 rounded-lg border border-border bg-background/90 px-4 py-2.5 text-muted-foreground backdrop-blur-sm"
    >
      <Icon name="lucide:loader-2" class="size-5 animate-spin" />
      <span>Planning your adventure...</span>
    </div>
  </div>

  <div
    v-else-if="error"
    class="absolute inset-0 z-10 flex items-center justify-center"
  >
    <div
      class="flex max-w-sm flex-col items-center gap-3 rounded-lg border border-border bg-background/95 px-5 py-4 text-center"
    >
      <Icon name="lucide:triangle-alert" class="size-6 text-destructive" />
      <p class="text-sm text-muted-foreground">{{ error }}</p>
      <button
        class="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
        @click="emit('retry')"
      >
        Retry
      </button>
    </div>
  </div>
</template>
