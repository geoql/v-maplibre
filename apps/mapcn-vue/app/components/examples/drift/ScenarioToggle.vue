<script setup lang="ts">
  import type {
    DriftScenarioToggleEmits,
    DriftScenarioToggleProps,
  } from '~/types/maritime-drift';

  defineProps<DriftScenarioToggleProps>();

  const emit = defineEmits<DriftScenarioToggleEmits>();
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Scenario</h3>
    <div class="flex gap-1">
      <button
        class="flex-1 rounded-md px-3 py-2 text-xs font-medium transition-colors"
        :class="
          mode === 'sar'
            ? 'bg-warning/15 text-warning border border-warning/40'
            : 'bg-muted text-muted-foreground border border-transparent hover:bg-accent'
        "
        @click="emit('update:mode', 'sar')"
      >
        SAR
      </button>
      <button
        class="flex-1 rounded-md px-3 py-2 text-xs font-medium transition-colors"
        :class="
          mode === 'spill'
            ? 'bg-muted-foreground/20 text-foreground border border-muted-foreground/40'
            : 'bg-muted text-muted-foreground border border-transparent hover:bg-accent'
        "
        @click="emit('update:mode', 'spill')"
      >
        Oil Spill
      </button>
    </div>
  </div>
</template>
