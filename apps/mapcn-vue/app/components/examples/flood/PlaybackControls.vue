<script setup lang="ts">
  import type {
    FloodPlaybackControlsEmits,
    FloodPlaybackControlsProps,
  } from '~/types/flood';

  defineProps<FloodPlaybackControlsProps>();
  const emit = defineEmits<FloodPlaybackControlsEmits>();
</script>

<template>
  <div class="mt-2.5 flex items-center gap-2">
    <button
      title="Reset"
      class="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
      @click="emit('reset')"
    >
      <Icon name="lucide:rotate-ccw" class="size-3.5" />
    </button>
    <button
      :title="isPlaying ? 'Pause' : 'Play'"
      class="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/80"
      @click="emit('togglePlay')"
    >
      <Icon
        :name="isPlaying ? 'lucide:pause' : 'lucide:play'"
        class="size-3.5"
      />
    </button>
    <div class="flex gap-0.5">
      <button
        v-for="s in speedOptions"
        :key="s"
        class="rounded px-1.5 py-0.5 text-2xs font-medium transition-colors"
        :class="
          speed === s
            ? 'bg-primary/20 text-primary'
            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
        "
        @click="emit('setSpeed', s)"
      >
        {{ s }}x
      </button>
    </div>
  </div>

  <!-- Year range labels -->
  <div class="mt-1.5 flex justify-between text-2xs text-muted-foreground">
    <span>{{ min }}</span>
    <span>{{ max }}</span>
  </div>
</template>
