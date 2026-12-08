<script setup lang="ts">
  import type {
    TroopNavWaypointListEmits,
    TroopNavWaypointListProps,
  } from '~/types/defense-troop-nav';

  defineProps<TroopNavWaypointListProps>();

  const emit = defineEmits<TroopNavWaypointListEmits>();

  function formatCoord(position: [number, number]): string {
    return `${position[1].toFixed(4)}°N, ${position[0].toFixed(4)}°E`;
  }
</script>

<template>
  <div v-if="waypoints.length > 0" class="space-y-1">
    <div
      v-for="wp in waypoints"
      :key="wp.id"
      class="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs hover:bg-accent"
    >
      <span
        class="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/20 text-2xs font-bold text-primary"
      >
        {{ wp.label.split('-')[1] }}
      </span>
      <span class="flex-1 truncate text-muted-foreground">
        {{ formatCoord(wp.position) }}
      </span>
      <button
        class="shrink-0 rounded p-0.5 text-muted-foreground hover:bg-destructive/20 hover:text-destructive"
        @click="emit('removeWaypoint', wp.id)"
      >
        <Icon name="lucide:x" class="size-3" />
      </button>
    </div>
  </div>

  <div v-else class="rounded-md bg-muted/50 px-3 py-4 text-center">
    <Icon
      name="lucide:map-pin-plus"
      class="mx-auto mb-1 size-5 text-muted-foreground"
    />
    <p class="text-xs text-muted-foreground">No waypoints yet</p>
  </div>
</template>
