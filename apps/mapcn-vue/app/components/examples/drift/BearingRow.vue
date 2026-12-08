<script setup lang="ts">
  import type {
    DriftBearingRowEmits,
    DriftBearingRowProps,
  } from '~/types/maritime-drift';
  import { Label } from '#shell/components/ui/label';

  const props = defineProps<DriftBearingRowProps>();

  const emit = defineEmits<DriftBearingRowEmits>();

  const BEARING_LABELS = [
    { label: 'N', val: 0 },
    { label: 'NE', val: 45 },
    { label: 'E', val: 90 },
    { label: 'SE', val: 135 },
    { label: 'S', val: 180 },
    { label: 'SW', val: 225 },
    { label: 'W', val: 270 },
    { label: 'NW', val: 315 },
  ];

  function formatBearing(deg: number): string {
    const found = BEARING_LABELS.find((b) => b.val === deg);
    return found ? found.label : `${deg}°`;
  }
</script>

<template>
  <div class="space-y-2">
    <div class="flex items-center justify-between">
      <Label class="text-xs" :for="id">{{ label }}</Label>
      <span class="font-mono text-xs tabular-nums text-muted-foreground">
        {{ formatBearing(value) }}
      </span>
    </div>
    <div class="flex flex-wrap gap-1">
      <button
        v-for="b in BEARING_LABELS"
        :key="b.val"
        class="rounded px-1.5 py-0.5 text-2xs font-medium transition-colors"
        :class="
          value === b.val
            ? activeClass
            : 'bg-muted text-muted-foreground border border-transparent hover:bg-accent'
        "
        @click="emit('update', b.val)"
      >
        {{ b.label }}
      </button>
    </div>
  </div>
</template>
