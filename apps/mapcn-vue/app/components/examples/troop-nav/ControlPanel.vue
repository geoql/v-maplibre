<script setup lang="ts">
  import type {
    TroopNavControlPanelProps,
    TroopNavControlPanelEmits,
  } from '~/types/defense-troop-nav';

  defineProps<TroopNavControlPanelProps>();

  const emit = defineEmits<TroopNavControlPanelEmits>();
</script>

<template>
  <div class="space-y-4 p-4">
    <div class="space-y-1">
      <h3 class="text-sm font-semibold">Waypoints</h3>
      <p class="text-caption text-muted-foreground">
        Click on the map to add waypoints (max 8)
      </p>
    </div>

    <ExamplesTroopNavWaypointList
      :waypoints="waypoints"
      @remove-waypoint="emit('removeWaypoint', $event)"
    />

    <ExamplesTroopNavRouteStats :route-stats="routeStats" />

    <ExamplesTroopNavElevationProfile :elevation-profile="elevationProfile" />

    <button
      v-if="waypoints.length > 0"
      class="flex w-full items-center justify-center gap-1.5 rounded-md border border-border/50 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive transition-colors hover:bg-destructive/20"
      @click="emit('clearRoute')"
    >
      <Icon name="lucide:trash-2" class="size-3.5" />
      Clear Route
    </button>
  </div>
</template>
