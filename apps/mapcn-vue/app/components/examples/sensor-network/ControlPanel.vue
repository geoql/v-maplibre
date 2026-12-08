<script setup lang="ts">
  import type {
    SensorNetworkControlPanelEmits,
    SensorNetworkControlPanelProps,
  } from '~/types/defense-sensor';
  import { Slider } from '#shell/components/ui/slider';
  import { Label } from '#shell/components/ui/label';

  defineProps<SensorNetworkControlPanelProps>();

  const radiusMultiplier = defineModel<number[]>('radiusMultiplier', {
    required: true,
  });

  const emit = defineEmits<SensorNetworkControlPanelEmits>();
</script>

<template>
  <div class="space-y-4 p-4">
    <ExamplesSensorNetworkTypeList
      :active-sensor-types="activeSensorTypes"
      :sensor-types="sensorTypes"
      @toggle-type="emit('toggleType', $event)"
    />

    <div class="rounded-lg border border-border bg-card p-3">
      <div class="mb-2 flex items-center justify-between">
        <Label class="text-sm">Detection Range</Label>
        <span class="text-xs text-muted-foreground"
          >{{ radiusMultiplier[0]?.toFixed(1) }}x</span
        >
      </div>
      <Slider
        v-model="radiusMultiplier"
        :min="0.5"
        :max="2"
        :step="0.1"
        :disabled="stats.totalSensors === 0"
      />
    </div>

    <ExamplesSensorNetworkStatusGrid :stats="stats" />

    <div class="rounded-lg border border-border bg-muted/50 p-3">
      <p class="text-xs text-muted-foreground">
        <strong>Demo:</strong> Distributed sensor network with pulsating
        detection radii, simulated threat events, and EW coverage along
        Arunachal Pradesh border region.
      </p>
    </div>
  </div>
</template>
