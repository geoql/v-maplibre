<script setup lang="ts">
  import type {
    OceanPlaybackControlsEmits,
    OceanPlaybackControlsProps,
  } from '~/types/maritime-ocean';

  defineProps<OceanPlaybackControlsProps>();

  const emit = defineEmits<OceanPlaybackControlsEmits>();

  const speedOptions = [0.25, 0.5, 1, 2];
</script>

<template>
  <div class="space-y-3">
    <h3 class="text-sm font-semibold">Animation</h3>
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

    <div class="space-y-1">
      <h4 class="text-xs font-medium text-muted-foreground">Speed</h4>
      <div class="flex gap-1">
        <button
          v-for="s in speedOptions"
          :key="s"
          class="flex-1 rounded-md px-2 py-1 text-xs font-medium transition-colors"
          :class="
            currentSpeed === s
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:bg-accent'
          "
          @click="emit('update:currentSpeed', s)"
        >
          {{ s }}x
        </button>
      </div>
    </div>
  </div>
</template>
