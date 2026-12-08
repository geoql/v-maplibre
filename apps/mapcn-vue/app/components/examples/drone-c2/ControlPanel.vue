<script setup lang="ts">
  import type {
    DroneC2ControlPanelEmits,
    DroneC2ControlPanelProps,
  } from '~/types/defense-drone-c2';

  defineProps<DroneC2ControlPanelProps>();

  const emit = defineEmits<DroneC2ControlPanelEmits>();

  const speedOptions = PLAYBACK_SPEED_OPTIONS;
</script>

<template>
  <div class="space-y-4 p-4">
    <ExamplesDroneC2UnitsList
      :units="units"
      :selected-unit-id="selectedUnitId"
      @select-unit="emit('selectUnit', $event)"
    />

    <div class="space-y-3">
      <h3 class="text-sm font-semibold">Playback</h3>
      <div class="flex items-center justify-center gap-2">
        <button
          class="rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          title="Reset"
          @click="emit('reset')"
        >
          <Icon name="lucide:rotate-ccw" class="size-4" />
        </button>
        <button
          class="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
          :title="isPlaying ? 'Pause' : 'Play'"
          @click="isPlaying ? emit('pause') : emit('play')"
        >
          <Icon
            :name="isPlaying ? 'lucide:pause' : 'lucide:play'"
            class="size-4"
          />
        </button>
      </div>

      <div class="space-y-1">
        <h4 class="text-xs font-medium text-muted-foreground">Speed</h4>
        <div class="flex gap-1">
          <button
            v-for="s in speedOptions"
            :key="s"
            class="flex-1 rounded-md px-2 py-1 text-xs font-medium transition-colors"
            :class="
              speed === s
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-accent'
            "
            @click="emit('setSpeed', s)"
          >
            {{ s }}x
          </button>
        </div>
      </div>
    </div>

    <div class="rounded-lg border border-border bg-muted/50 p-3">
      <p class="text-xs text-muted-foreground">
        <strong>Multi-Drone C2:</strong> 4 UAVs + 2 UGVs patrolling the Thar
        Desert, Rajasthan. Click a unit to track it.
      </p>
    </div>
  </div>
</template>
