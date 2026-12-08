<script setup lang="ts">
  import type {
    ChokepointsControlPanelEmits,
    ChokepointsControlPanelProps,
  } from '~/types/maritime-chokepoints';

  defineProps<ChokepointsControlPanelProps>();

  const emit = defineEmits<ChokepointsControlPanelEmits>();
</script>

<template>
  <div class="space-y-4 p-4">
    <!-- Chokepoint selector -->
    <div class="space-y-2">
      <h3 class="text-sm font-semibold">Chokepoint</h3>
      <div class="grid grid-cols-2 gap-1.5">
        <button
          v-for="cp in chokepoints"
          :key="cp.id"
          class="rounded-md px-2.5 py-2 text-xs font-medium transition-colors"
          :class="
            selectedId === cp.id
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:bg-accent hover:text-foreground'
          "
          @click="emit('selectChokepoint', cp.id)"
        >
          {{ cp.name }}
        </button>
      </div>
    </div>

    <ExamplesChokepointsRadiusControls
      :hexagon-radius="hexagonRadius"
      :elevation-scale="elevationScale"
      @set-hexagon-radius="emit('setHexagonRadius', $event)"
      @set-elevation-scale="emit('setElevationScale', $event)"
    />

    <ExamplesChokepointsPlaybackControls
      :show-sts="showSts"
      :is-playing="isPlaying"
      @toggle-sts="emit('toggleSts')"
      @play="emit('play')"
      @pause="emit('pause')"
      @reset="emit('reset')"
    />

    <ExamplesChokepointsLegend />

    <ExamplesChokepointsStatsGrid :stats="stats" />

    <div class="rounded-lg border border-border bg-muted/50 p-3">
      <p class="text-xs text-muted-foreground">
        <strong>Maritime Defense:</strong> Strategic chokepoint monitoring with
        vessel-density heatmaps and ship-to-ship transfer detection for
        dark-fleet identification.
      </p>
    </div>
  </div>
</template>
