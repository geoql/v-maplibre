<script setup lang="ts">
  import type { FloodTimeHeaderProps } from '~/types/flood';

  defineProps<FloodTimeHeaderProps>();
</script>

<template>
  <div class="mb-2.5 flex items-center justify-between text-xs">
    <span class="font-mono text-foreground">{{ rangeLabel }}</span>
    <div class="flex items-center gap-2">
      <span v-if="loading" class="text-muted-foreground">Loading...</span>
      <template v-else-if="isPlaying">
        <span class="text-primary">Playing</span>
        <span class="font-mono text-muted-foreground"
          >{{ playbackProgress }}%</span
        >
      </template>
      <span v-else-if="isFiltered" class="text-primary">Filtered</span>
      <Icon
        name="lucide:calendar-range"
        class="size-3.5 text-muted-foreground"
      />
    </div>
  </div>
</template>
