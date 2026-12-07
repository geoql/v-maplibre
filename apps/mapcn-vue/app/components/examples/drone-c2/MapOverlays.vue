<script setup lang="ts">
  import type { DroneC2MapOverlaysProps } from '~/types/defense-drone-c2';

  const props = defineProps<DroneC2MapOverlaysProps>();

  const selected = computed(() =>
    props.selectedUnit && props.selectedTelemetry
      ? { unit: props.selectedUnit, telemetry: props.selectedTelemetry }
      : null,
  );
</script>

<template>
  <div
    v-if="props.breaches.length > 0"
    class="absolute bottom-16 left-1/2 z-10 -translate-x-1/2"
  >
    <div
      class="flex items-center gap-2 rounded-lg border border-destructive/50 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive backdrop-blur-sm"
    >
      <Icon name="lucide:shield-alert" class="size-4 shrink-0" />
      <span>
        Geofence breach:
        {{ props.breaches.map((b) => b.callsign).join(', ') }}
      </span>
    </div>
  </div>

  <div v-if="selected" class="absolute bottom-4 left-1/2 z-10 -translate-x-1/2">
    <ExamplesDroneC2TelemetryPanel
      :unit="selected.unit"
      :telemetry="selected.telemetry"
    />
  </div>
</template>
