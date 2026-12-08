<script setup lang="ts">
  import type {
    ChokepointsPlaybackControlsEmits,
    ChokepointsPlaybackControlsProps,
  } from '~/types/maritime-chokepoints';

  defineProps<ChokepointsPlaybackControlsProps>();

  const emit = defineEmits<ChokepointsPlaybackControlsEmits>();
</script>

<template>
  <div class="space-y-2">
    <div class="flex items-center justify-between">
      <h3 class="text-sm font-semibold">STS Events</h3>
      <button
        class="rounded-md px-2 py-0.5 text-xs font-medium transition-colors"
        :class="
          showSts
            ? 'bg-warning/20 text-warning'
            : 'bg-muted text-muted-foreground'
        "
        @click="emit('toggleSts')"
      >
        {{ showSts ? 'Visible' : 'Hidden' }}
      </button>
    </div>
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
  </div>
</template>
