<script setup lang="ts">
  import type {
    MaritimeControlPanelEmits,
    MaritimeControlPanelProps,
  } from '~/types/defense-maritime';

  defineProps<MaritimeControlPanelProps>();

  const emit = defineEmits<MaritimeControlPanelEmits>();
</script>

<template>
  <div class="space-y-4 p-4">
    <ExamplesMaritimeShipTypeList
      :active-ship-types="activeShipTypes"
      @toggle-ship-type="emit('toggleShipType', $event)"
    />

    <ExamplesMaritimePlaybackControls
      :is-playing="isPlaying"
      :speed="speed"
      @play="emit('play')"
      @pause="emit('pause')"
      @reset="emit('reset')"
      @set-speed="emit('setSpeed', $event)"
    />

    <ExamplesMaritimeStatsGrid :stats="stats" />

    <div class="rounded-lg border border-border bg-muted/50 p-3">
      <p class="text-xs text-muted-foreground">
        <strong>Maritime Domain Awareness:</strong> Indian Navy western coast
        surveillance with EEZ monitoring, coastal radar coverage, and ship
        tracking.
      </p>
    </div>
  </div>
</template>
