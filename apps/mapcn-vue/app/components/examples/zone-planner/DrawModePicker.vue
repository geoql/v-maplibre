<script setup lang="ts">
  import type {
    DrawMode,
    ZonePlannerDrawModePickerEmits,
    ZonePlannerDrawModePickerProps,
  } from '~/types/defense-zone-planner';

  defineProps<ZonePlannerDrawModePickerProps>();

  const emit = defineEmits<ZonePlannerDrawModePickerEmits>();

  const DRAW_MODES: { value: DrawMode; icon: string; label: string }[] = [
    { value: 'polygon', icon: 'lucide:pentagon', label: 'Draw polygon' },
    { value: 'rectangle', icon: 'lucide:square', label: 'Draw rectangle' },
    { value: 'select', icon: 'lucide:mouse-pointer-2', label: 'Select & edit' },
    { value: 'static', icon: 'lucide:eye', label: 'View only' },
  ];
</script>

<template>
  <div class="text-sm font-semibold">Draw Mode</div>
  <div class="flex items-center gap-1">
    <button
      v-for="mode in DRAW_MODES"
      :key="mode.value"
      class="flex size-8 items-center justify-center rounded-md transition-colors"
      :class="
        drawMode === mode.value
          ? 'bg-primary text-primary-foreground'
          : 'hover:bg-accent'
      "
      :title="mode.label"
      @click="emit('setMode', mode.value)"
    >
      <Icon :name="mode.icon" class="size-4" />
    </button>
  </div>
</template>
