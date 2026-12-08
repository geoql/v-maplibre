<script setup lang="ts">
  import type {
    AisGlobeControlPanelEmits,
    AisGlobeControlPanelProps,
  } from '~/types/maritime-ais';

  defineProps<AisGlobeControlPanelProps>();

  const emit = defineEmits<AisGlobeControlPanelEmits>();
</script>

<template>
  <div class="space-y-4 p-4">
    <!-- Vessel type toggles -->
    <ExamplesAisGlobeVesselTypeList
      :active-vessel-types="activeVesselTypes"
      @toggle-vessel-type="emit('toggleVesselType', $event)"
    />

    <!-- Dark fleet toggle -->
    <div class="space-y-2">
      <h3 class="text-sm font-semibold">Detection</h3>
      <button
        class="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs transition-colors"
        :class="
          highlightDarkOnly
            ? 'bg-destructive/15 text-destructive'
            : 'text-muted-foreground/50 hover:bg-accent hover:text-foreground'
        "
        @click="emit('toggleDarkOnly')"
      >
        <Icon
          :name="highlightDarkOnly ? 'lucide:eye' : 'lucide:eye-off'"
          class="size-3.5 shrink-0"
        />
        <span class="font-medium">Highlight dark fleet only</span>
      </button>
    </div>

    <!-- Playback controls -->
    <ExamplesAisGlobePlaybackControls
      :is-playing="isPlaying"
      :speed="speed"
      @play="emit('play')"
      @pause="emit('pause')"
      @reset="emit('reset')"
      @set-speed="emit('setSpeed', $event)"
    />

    <!-- Stats grid -->
    <ExamplesAisGlobeStatsGrid :stats="stats" />

    <!-- Descriptor -->
    <div class="rounded-lg border border-border bg-muted/50 p-3">
      <p class="text-xs text-muted-foreground">
        <strong>Global AIS Tracking:</strong> {{ stats.totalTracked }} vessels
        monitored across {{ 10 }} major shipping lanes with AIS gap detection
        identifying {{ stats.darkVessels }} dark vessels.
      </p>
    </div>
  </div>
</template>
