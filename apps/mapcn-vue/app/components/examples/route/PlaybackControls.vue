<script setup lang="ts">
  import type {
    RoutePlaybackControlsEmits,
    RoutePlaybackControlsProps,
  } from '~/types/route';
  import {
    formatDistanceKm,
    formatDuration,
  } from '~/composables/use-route-utils';

  defineProps<RoutePlaybackControlsProps>();
  const emit = defineEmits<RoutePlaybackControlsEmits>();

  function handleSeek(value: number[] | undefined): void {
    emit('seek', value?.[0] ?? 0);
  }
</script>

<template>
  <div
    class="absolute bottom-4 left-48 right-14 z-10 rounded-xl bg-background/95 shadow-lg backdrop-blur-sm"
  >
    <div class="p-4">
      <div class="mb-3 flex items-center justify-between">
        <div class="flex gap-2">
          <button
            class="flex size-9 items-center justify-center rounded-full border transition-colors"
            :class="[
              isPlaying
                ? 'border-primary bg-primary text-primary-foreground'
                : `
                    border-border
                    hover:bg-muted
                  `,
            ]"
            :disabled="!hasRoute"
            @click="emit('togglePlay')"
          >
            <Icon
              :name="isPlaying ? 'lucide:pause' : 'lucide:play'"
              class="size-4"
            />
          </button>
          <button
            class="flex size-9 items-center justify-center rounded-full border border-border transition-colors hover:bg-muted"
            :disabled="!hasRoute"
            @click="emit('stop')"
          >
            <Icon name="lucide:square" class="size-3.5" />
          </button>
        </div>

        <div class="text-right text-sm text-muted-foreground">
          <div>{{ Math.round(progress) }}% complete</div>
          <div v-if="routeInfo" class="text-xs">
            {{ formatDistanceKm(routeInfo.distance) }} •
            {{ formatDuration(routeInfo.duration) }}
          </div>
        </div>
      </div>

      <div class="mb-3">
        <Slider
          :model-value="[progress]"
          :min="0"
          :max="100"
          :step="0.1"
          :disabled="!hasRoute"
          @update:model-value="handleSeek"
        />
      </div>

      <div class="flex items-center gap-3">
        <span class="text-xs text-muted-foreground">Speed:</span>
        <div class="flex gap-1">
          <button
            v-for="s in speedOptions"
            :key="s"
            class="rounded-md border px-2 py-0.5 text-xs transition-colors"
            :class="speedClass(s)"
            @click="emit('setSpeed', s)"
          >
            {{ s }}x
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
