<script setup lang="ts">
  import type {
    AltitudeLayer,
    AirDefenseControlPanelProps,
    AirDefenseControlPanelEmits,
  } from '~/types/defense-air-defense';
  import { Slider } from '#shell/components/ui/slider';

  const props = defineProps<AirDefenseControlPanelProps>();

  const emit = defineEmits<AirDefenseControlPanelEmits>();

  const ALTITUDE_OPTIONS: { value: AltitudeLayer | 'all'; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'low', label: 'Low' },
    { value: 'mid', label: 'Mid' },
    { value: 'high', label: 'High' },
  ];

  const speedValue = computed({
    get: () => props.sweepSpeed,
    set: (val: number[]) => emit('update:sweepSpeed', val),
  });
</script>

<template>
  <div class="space-y-4 p-4">
    <div class="space-y-2">
      <h3 class="text-sm font-semibold">Altitude Layer</h3>
      <div class="flex gap-1">
        <button
          v-for="opt in ALTITUDE_OPTIONS"
          :key="opt.value"
          class="flex flex-1 items-center justify-center rounded-md px-2 py-1.5 text-xs font-medium transition-colors"
          :class="
            activeAltitude === opt.value
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:bg-accent'
          "
          @click="emit('setAltitude', opt.value)"
        >
          {{ opt.label }}
        </button>
      </div>
    </div>

    <ExamplesAirDefenseRadarTiers
      :tier-configs="tierConfigs"
      :active-tiers="activeTiers"
      @toggle-tier="emit('toggleTier', $event)"
    />

    <div class="space-y-2">
      <h3 class="text-sm font-semibold">
        Sweep Speed: {{ sweepSpeed[0] ?? 1 }}x
      </h3>
      <Slider v-model="speedValue" :min="0.5" :max="4" :step="0.5" />
    </div>

    <ExamplesAirDefenseStats :stats="stats" />

    <div class="rounded-lg border border-border bg-muted/50 p-3">
      <p class="text-xs text-muted-foreground">
        Layered air defense radar coverage around Jaisalmer. Toggle altitude
        layers and radar tiers to visualize coverage gaps.
      </p>
    </div>
  </div>
</template>
