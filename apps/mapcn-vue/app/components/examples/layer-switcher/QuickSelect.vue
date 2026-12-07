<script setup lang="ts">
  import type {
    LayerSwitcherQuickSelectEmits,
    LayerSwitcherQuickSelectProps,
  } from '~/types/layer-switcher';

  const props = defineProps<LayerSwitcherQuickSelectProps>();

  const emit = defineEmits<LayerSwitcherQuickSelectEmits>();

  function getQuickSelectClass(id: string): string {
    return props.currentStyleId === id
      ? 'border-primary bg-primary/10 text-primary'
      : 'border-border hover:bg-muted';
  }
</script>

<template>
  <div class="mt-4 bg-card p-4">
    <h3 class="mb-3 font-medium">Quick Select</h3>
    <div class="grid grid-cols-3 gap-2">
      <button
        v-for="style in props.styles"
        :key="style.id"
        class="flex flex-col items-center gap-1 p-3 text-sm transition-colors"
        :class="getQuickSelectClass(style.id)"
        @click="emit('select', style)"
      >
        <Icon :name="style.icon" class="size-5" />
        <span class="text-xs">{{ style.name }}</span>
      </button>
    </div>
  </div>
</template>
