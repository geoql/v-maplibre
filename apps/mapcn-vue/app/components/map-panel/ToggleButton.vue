<script setup lang="ts">
  import type {
    MapPanelToggleButtonEmits,
    MapPanelToggleButtonProps,
  } from '~/types/components';

  defineProps<MapPanelToggleButtonProps>();
  const emit = defineEmits<MapPanelToggleButtonEmits>();
</script>

<template>
  <button
    class="absolute right-3 top-32 z-30 flex size-10 items-center justify-center rounded-md border border-primary/40 bg-primary text-primary-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-primary/90"
    :aria-expanded="expanded"
    aria-controls="map-panel"
    @click="emit('toggle')"
  >
    <Icon name="lucide:sliders-horizontal" class="size-4" />
    <span class="sr-only">Open controls</span>
  </button>
</template>
