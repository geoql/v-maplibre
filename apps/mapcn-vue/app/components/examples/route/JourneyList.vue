<script setup lang="ts">
  import type { RouteJourneyListProps } from '~/types/route';
  import {
    formatDuration,
    formatDistanceKm,
  } from '~/composables/use-route-utils';

  defineProps<RouteJourneyListProps>();
</script>

<template>
  <div class="border-t border-border">
    <div class="border-b border-border bg-muted/30 px-4 py-2">
      <span
        class="text-xs font-medium tracking-wider text-muted-foreground uppercase"
        >Journey</span
      >
    </div>

    <div class="divide-y divide-border">
      <div v-for="(stop, index) in stops" :key="stop.icon" class="relative">
        <div
          v-if="index < stops.length - 1"
          class="absolute top-10 bottom-0 left-6 w-0.5 bg-linear-to-b from-border to-border/50"
        ></div>

        <div class="flex gap-3 p-3">
          <div :class="badgeClass(stop)">
            <Icon :name="stop.icon" :class="iconClass(stop)" />
          </div>

          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-2">
              <span class="truncate text-sm font-medium">{{ stop.name }}</span>
              <span
                v-if="index === 0"
                class="shrink-0 text-xs text-muted-foreground"
              >
                Now
              </span>
              <span
                v-else-if="legs.length >= index"
                class="shrink-0 text-xs font-medium text-foreground"
              >
                {{ arrivalTime(index) }}
              </span>
            </div>

            <div
              v-if="index < legs.length"
              class="mt-0.5 flex items-center gap-3 text-xs text-muted-foreground"
            >
              <span>{{ formatDuration(legDuration(index)) }}</span>
              <span class="text-border">&bull;</span>
              <span>{{ formatDistanceKm(legDistance(index)) }}</span>
            </div>

            <div
              v-if="stop.type === 'start'"
              class="mt-0.5 text-xs text-success dark:text-success"
            >
              Starting point
            </div>
            <div
              v-else-if="stop.type === 'end'"
              class="mt-0.5 text-xs text-destructive dark:text-destructive"
            >
              Final destination
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
