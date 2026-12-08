<script setup lang="ts">
  import type {
    DangerLevel,
    NbcPlumeControlPanelProps,
    NbcPlumeControlPanelEmits,
  } from '~/types/defense-nbc';

  defineProps<NbcPlumeControlPanelProps>();

  const emit = defineEmits<NbcPlumeControlPanelEmits>();

  const ZONE_LEGEND: {
    level: DangerLevel;
    label: string;
    colorClass: string;
  }[] = [
    { level: 'lethal', label: 'Lethal (0–2 km)', colorClass: 'bg-red-600' },
    { level: 'danger', label: 'Danger (0–5 km)', colorClass: 'bg-orange-500' },
    {
      level: 'caution',
      label: 'Caution (0–10 km)',
      colorClass: 'bg-yellow-500',
    },
  ];
</script>

<template>
  <div class="space-y-4 p-4">
    <ExamplesNbcPlumeHazardPicker
      :hazard-type="hazardType"
      @update:hazard-type="emit('update:hazardType', $event)"
    />

    <ExamplesNbcPlumeWindControls
      :wind-direction="windDirection"
      :wind-speed="windSpeed"
      @update:wind-direction="emit('update:windDirection', $event)"
      @update:wind-speed="emit('update:windSpeed', $event)"
    />

    <ExamplesNbcPlumeSimulationStats
      :has-source="hasSource"
      :expansion="expansion"
      :stats="stats"
    />

    <div class="space-y-2">
      <h3 class="text-sm font-semibold">Danger Zones</h3>
      <div class="space-y-1">
        <div
          v-for="zone in ZONE_LEGEND"
          :key="zone.level"
          class="flex items-center gap-2 text-xs text-muted-foreground"
        >
          <span
            class="size-2.5 shrink-0 rounded-full"
            :class="zone.colorClass"
          ></span>
          {{ zone.label }}
        </div>
      </div>
    </div>

    <div class="flex gap-2">
      <button
        v-if="hasSource"
        class="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-destructive/10 px-3 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/20"
        @click="emit('reset')"
      >
        <Icon name="lucide:trash-2" class="size-3.5" />
        Clear
      </button>
    </div>

    <div class="rounded-lg border border-border bg-muted/50 p-3">
      <p class="text-xs text-muted-foreground">
        Click on the map to place a hazard source. The plume will expand
        downwind based on wind direction and speed.
      </p>
    </div>
  </div>
</template>
