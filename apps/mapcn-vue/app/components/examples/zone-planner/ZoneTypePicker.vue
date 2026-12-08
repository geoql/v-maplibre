<script setup lang="ts">
  import type {
    ZonePlannerZoneTypePickerEmits,
    ZonePlannerZoneTypePickerProps,
  } from '~/types/defense-zone-planner';

  defineProps<ZonePlannerZoneTypePickerProps>();

  const emit = defineEmits<ZonePlannerZoneTypePickerEmits>();
</script>

<template>
  <div class="text-sm font-semibold">Zone Type</div>
  <div class="flex flex-wrap items-center gap-1.5">
    <button
      v-for="opt in options"
      :key="opt.value"
      class="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors"
      :class="
        activeZoneType === opt.value
          ? 'bg-primary text-primary-foreground'
          : 'hover:bg-accent'
      "
      @click="emit('setZoneType', opt.value)"
    >
      <span class="size-2 rounded-full" :class="opt.dotClass"></span>
      {{ opt.label }}
    </button>
  </div>
</template>
