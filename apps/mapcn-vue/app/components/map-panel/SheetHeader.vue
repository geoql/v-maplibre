<script setup lang="ts">
  import type {
    MapPanelSheetHeaderEmits,
    MapPanelSheetHeaderProps,
  } from '~/types/components';

  defineProps<MapPanelSheetHeaderProps>();
  const emit = defineEmits<MapPanelSheetHeaderEmits>();
</script>

<template>
  <div
    class="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background px-4 py-2"
  >
    <slot name="header">
      <h3
        v-if="title"
        class="font-mono text-caption uppercase tracking-caps text-muted-foreground"
      >
        {{ title }}
      </h3>
    </slot>
    <button
      type="button"
      class="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      @click="emit('close')"
    >
      <Icon name="lucide:x" class="size-4" />
      <span class="sr-only">Close</span>
    </button>
  </div>
</template>
