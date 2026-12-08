<script setup lang="ts">
  import type { TroopNavRouteStatsProps } from '~/types/defense-troop-nav';

  defineProps<TroopNavRouteStatsProps>();
</script>

<template>
  <div v-if="routeStats" class="space-y-2">
    <Separator />
    <h3 class="text-sm font-semibold">Route Stats</h3>
    <div class="grid grid-cols-2 gap-2">
      <div class="rounded-md bg-primary/10 px-2.5 py-2 ring-1 ring-primary/20">
        <div class="text-2xs text-muted-foreground">Distance</div>
        <div class="text-sm font-semibold text-primary">
          {{ routeStats.distanceKm.toFixed(1) }} km
        </div>
      </div>
      <div class="rounded-md bg-muted/50 px-2.5 py-2">
        <div class="text-2xs text-muted-foreground">Est. Time</div>
        <div class="text-sm font-semibold">
          {{ routeStats.timeHours.toFixed(1) }} hrs
        </div>
      </div>
      <div class="rounded-md bg-muted/50 px-2.5 py-2">
        <div class="text-2xs text-muted-foreground">Elev. Gain</div>
        <div class="text-sm font-semibold text-success">
          +{{ routeStats.elevationGain }} m
        </div>
      </div>
      <div class="rounded-md bg-muted/50 px-2.5 py-2">
        <div class="text-2xs text-muted-foreground">Elev. Loss</div>
        <div class="text-sm font-semibold text-destructive">
          -{{ routeStats.elevationLoss }} m
        </div>
      </div>
    </div>
  </div>
</template>
