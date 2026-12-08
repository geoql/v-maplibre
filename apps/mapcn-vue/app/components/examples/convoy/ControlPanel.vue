<script setup lang="ts">
  import type {
    ConvoyControlPanelEmits,
    ConvoyControlPanelProps,
  } from '~/types/defense-convoy';

  defineProps<ConvoyControlPanelProps>();

  const emit = defineEmits<ConvoyControlPanelEmits>();
</script>

<template>
  <div class="space-y-4 p-4">
    <ExamplesConvoyUnitList
      :convoys="convoys"
      :selected-convoy-id="selectedConvoyId"
      @select-convoy="emit('selectConvoy', $event)"
    />

    <ExamplesConvoyPlaybackControls
      :is-playing="isPlaying"
      :speed="speed"
      @play="emit('play')"
      @pause="emit('pause')"
      @reset="emit('reset')"
      @set-speed="emit('setSpeed', $event)"
    />

    <div class="rounded-lg border border-border bg-muted/50 p-3">
      <p class="text-xs text-muted-foreground">
        <strong>Convoy Tracker:</strong> 3 military supply convoys across the
        Jodhpur–Jaisalmer–Barmer corridor. Click a convoy to track.
      </p>
    </div>
  </div>
</template>
