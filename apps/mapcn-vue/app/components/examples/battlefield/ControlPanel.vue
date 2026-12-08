<script setup lang="ts">
  import type {
    BattlefieldControlPanelEmits,
    BattlefieldControlPanelProps,
  } from '~/types/defense-terrain';

  const props = defineProps<BattlefieldControlPanelProps>();

  const emit = defineEmits<BattlefieldControlPanelEmits>();

  // Stable per-unit style objects so the v-for does not allocate on re-render
  const unitRows = computed(() =>
    props.units.map((unit) => ({
      ...unit,
      dotStyle: { backgroundColor: `rgb(${unit.color.join(',')})` },
    })),
  );
</script>

<template>
  <div class="space-y-4 p-4">
    <ExamplesBattlefieldMissionTimeline
      :mission-phases="missionPhases"
      :current-phase="currentPhase"
      :progress="progress"
      @seek="emit('seek', $event)"
    />

    <ExamplesBattlefieldPlaybackControls
      :is-playing="isPlaying"
      :speed="speed"
      @play="emit('play')"
      @pause="emit('pause')"
      @reset="emit('reset')"
      @set-speed="emit('setSpeed', $event)"
    />

    <ExamplesBattlefieldUnitFilters
      :active-unit-types="activeUnitTypes"
      @toggle-unit="emit('toggleUnit', $event)"
    />

    <div class="space-y-1.5">
      <h3 class="text-sm font-semibold">Active Units</h3>
      <div
        v-for="unit in unitRows"
        :key="unit.id"
        class="flex items-center gap-2 text-xs text-muted-foreground"
      >
        <div class="size-2 rounded-full" :style="unit.dotStyle"></div>
        <span class="font-medium">{{ unit.callsign }}</span>
        <span class="ml-auto">{{ unit.strength }} pax</span>
      </div>
    </div>
  </div>
</template>
