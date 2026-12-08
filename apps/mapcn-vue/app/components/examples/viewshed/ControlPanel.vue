<script setup lang="ts">
  import type {
    ViewshedControlPanelProps,
    ViewshedControlPanelEmits,
  } from '~/types/defense-viewshed';

  const props = defineProps<ViewshedControlPanelProps>();

  const emit = defineEmits<ViewshedControlPanelEmits>();

  function heightLabel(h: number): string {
    if (h <= 2) return `${h}m Standing`;
    if (h <= 5) return `${h}m Crouching`;
    if (h <= 10) return `${h}m Vehicle`;
    if (h <= 20) return `${h}m Structure`;
    return `${h}m Tower`;
  }
</script>

<template>
  <div class="space-y-4 p-4">
    <div class="space-y-2">
      <h3 class="text-sm font-semibold">Observer Height</h3>
      <div class="flex flex-wrap gap-1">
        <button
          v-for="h in heightOptions"
          :key="h"
          class="rounded-md px-2 py-1.5 text-xs font-medium transition-colors"
          :class="
            observerHeight === h
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:bg-accent'
          "
          @click="emit('setHeight', h)"
        >
          {{ heightLabel(h) }}
        </button>
      </div>
    </div>

    <ExamplesViewshedObserverList
      :observers="observers"
      :max-observers="maxObservers"
      @remove="emit('removeObserver', $event)"
    />

    <div class="space-y-1.5 rounded-lg border border-border bg-muted/50 p-3">
      <div class="flex items-center justify-between text-xs">
        <span class="text-muted-foreground">Visible Area</span>
        <span class="font-mono font-semibold">
          {{ props.totalVisibleAreaKm2.toFixed(1) }} km²
        </span>
      </div>
      <div class="flex items-center justify-between text-xs">
        <span class="text-muted-foreground">Observer Count</span>
        <span class="font-mono font-semibold">{{ observers.length }}</span>
      </div>
    </div>

    <div class="flex gap-2">
      <button
        v-if="observers.length > 0"
        class="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-destructive/10 px-3 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/20"
        @click="emit('clearAll')"
      >
        <Icon name="lucide:trash-2" class="size-3.5" />
        Clear All
      </button>
    </div>

    <div class="rounded-lg border border-border bg-muted/50 p-3">
      <p class="text-xs text-muted-foreground">
        Click on the map to place observer points (max {{ maxObservers }}).
        Higher positions reveal more terrain.
      </p>
    </div>
  </div>
</template>
