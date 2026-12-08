<script setup lang="ts">
  import type {
    DriftPlaybackControlsEmits,
    DriftPlaybackControlsProps,
  } from '~/types/maritime-drift';

  defineProps<DriftPlaybackControlsProps>();

  const emit = defineEmits<DriftPlaybackControlsEmits>();
</script>

<template>
  <div class="space-y-3">
    <h3 class="text-sm font-semibold">Playback</h3>
    <div class="flex items-center justify-center gap-2">
      <button
        class="rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        title="Reset"
        @click="emit('reset')"
      >
        <Icon name="lucide:rotate-ccw" class="size-4" />
      </button>
      <button
        class="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        :title="isPlaying ? 'Pause' : 'Play'"
        @click="isPlaying ? emit('pause') : emit('play')"
      >
        <Icon
          :name="isPlaying ? 'lucide:pause' : 'lucide:play'"
          class="size-4"
        />
      </button>
    </div>

    <!-- Heatmap toggle -->
    <button
      class="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs transition-colors"
      :class="
        showHeatmap
          ? 'bg-primary/15 text-foreground'
          : 'text-muted-foreground/50 hover:bg-accent hover:text-foreground'
      "
      @click="emit('update:showHeatmap', !showHeatmap)"
    >
      <Icon name="lucide:flame" class="size-3.5 shrink-0" />
      <span class="font-medium">Density heatmap</span>
    </button>
  </div>
</template>
