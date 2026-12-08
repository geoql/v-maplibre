<script setup lang="ts">
  import type {
    PromapViewControlsEmits,
    PromapViewControlsProps,
  } from '~/types/promap';

  defineProps<PromapViewControlsProps>();
  const emit = defineEmits<PromapViewControlsEmits>();
</script>

<template>
  <div>
    <label class="mb-1.5 block text-xs font-medium">View Mode</label>
    <div class="flex gap-1 rounded-lg border border-border/50 bg-muted/50 p-1">
      <button
        class="flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
        :class="
          viewMode === 'levels'
            ? 'bg-background text-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
        "
        @click="emit('setMode', 'levels')"
      >
        <Icon name="lucide:dollar-sign" class="mr-1 inline size-3" />
        Levels
      </button>
      <button
        class="flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
        :class="
          viewMode === 'changes'
            ? 'bg-background text-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
        "
        @click="emit('setMode', 'changes')"
      >
        <Icon name="lucide:trending-up" class="mr-1 inline size-3" />
        Changes
      </button>
    </div>
  </div>

  <div
    class="flex items-center justify-between rounded-lg border border-border/50 bg-muted/30 px-3 py-2"
  >
    <div>
      <p class="text-xs font-medium">LocalView</p>
      <p class="text-2xs text-muted-foreground">
        Re-bucket colors for visible area
      </p>
    </div>
    <button
      class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
      :class="localView ? 'bg-primary' : 'bg-muted-foreground/30'"
      role="switch"
      :aria-checked="localView"
      @click="emit('toggleLocalView')"
    >
      <span
        class="pointer-events-none inline-block size-4 rounded-full bg-white shadow-lg ring-0 transition-transform"
        :class="localView ? 'translate-x-4' : 'translate-x-0'"
      ></span>
    </button>
  </div>
</template>
