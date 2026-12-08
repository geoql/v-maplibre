<script setup lang="ts">
  import type {
    HazardType,
    NbcHazardPickerEmits,
    NbcHazardPickerProps,
  } from '~/types/defense-nbc';

  defineProps<NbcHazardPickerProps>();

  const emit = defineEmits<NbcHazardPickerEmits>();

  const HAZARD_TYPES: { type: HazardType; label: string; icon: string }[] = [
    { type: 'nuclear', label: 'Nuclear', icon: 'lucide:atom' },
    { type: 'biological', label: 'Bio', icon: 'lucide:bug' },
    { type: 'chemical', label: 'Chemical', icon: 'lucide:flask-conical' },
  ];
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Hazard Type</h3>
    <div class="flex gap-1">
      <button
        v-for="h in HAZARD_TYPES"
        :key="h.type"
        class="flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors"
        :class="
          hazardType === h.type
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-muted-foreground hover:bg-accent'
        "
        @click="emit('update:hazardType', h.type)"
      >
        <Icon :name="h.icon" class="size-3.5" />
        {{ h.label }}
      </button>
    </div>
  </div>
</template>
