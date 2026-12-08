<script setup lang="ts">
  import type {
    BorderSurveillanceControlPanelEmits,
    BorderSurveillanceControlPanelProps,
  } from '~/types/defense-border';

  defineProps<BorderSurveillanceControlPanelProps>();

  const emit = defineEmits<BorderSurveillanceControlPanelEmits>();

  function getAlertBadgeClass(level: string): string {
    return level === 'high'
      ? 'bg-destructive/15 text-destructive'
      : 'bg-orange-500/15 text-orange-600';
  }
</script>

<template>
  <div class="space-y-4 p-4">
    <ExamplesBorderSurveillanceLayerList
      :visible-layers="visibleLayers"
      :camera-count="cameraCount"
      @toggle-layer="emit('toggleLayer', $event)"
    />

    <ExamplesBorderSurveillancePatrolControls
      :is-playing="isPlaying"
      :speed="speed"
      @play="emit('play')"
      @pause="emit('pause')"
      @set-speed="emit('setSpeed', $event)"
    />

    <div class="space-y-2">
      <h3 class="text-sm font-semibold">Zone Alerts</h3>
      <div class="space-y-1">
        <div
          v-for="zone in intrusionZones"
          :key="zone.id"
          class="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs"
        >
          <span
            class="inline-flex rounded-full px-1.5 py-0.5 text-2xs font-bold uppercase"
            :class="getAlertBadgeClass(zone.alertLevel)"
          >
            {{ zone.alertLevel }}
          </span>
          <span class="font-medium text-foreground">{{ zone.name }}</span>
        </div>
      </div>
    </div>

    <div class="rounded-lg border border-border bg-muted/50 p-3">
      <p class="text-xs text-muted-foreground">
        <strong>Border Surveillance:</strong> Ladakh LAC sector with 8
        surveillance cameras, 2 patrol routes, and 3 intrusion detection zones.
      </p>
    </div>
  </div>
</template>
