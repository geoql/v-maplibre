<script setup lang="ts">
  import type {
    CablesControlPanelProps,
    CablesControlPanelEmits,
  } from '~/types/maritime-cables';

  defineProps<CablesControlPanelProps>();

  const emit = defineEmits<CablesControlPanelEmits>();
</script>

<template>
  <div class="space-y-4 p-4">
    <ExamplesCablesCableList
      :cables="cables"
      :selected-cable-id="selectedCableId"
      @select-cable="emit('selectCable', $event)"
    />

    <div class="space-y-3">
      <h3 class="text-sm font-semibold">Layers</h3>
      <button
        class="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-xs transition-colors hover:bg-accent"
        @click="emit('toggleEez')"
      >
        <span class="flex items-center gap-2">
          <Icon name="lucide:globe-2" class="size-3.5" />
          <span>EEZ Zones</span>
        </span>
        <span
          class="size-2 rounded-full transition-colors"
          :class="showEez ? 'bg-primary' : 'bg-muted-foreground/30'"
        ></span>
      </button>
    </div>

    <div class="space-y-2">
      <h3 class="text-sm font-semibold">Cut Risk</h3>
      <div class="flex items-center gap-3 px-2.5 text-caption">
        <span class="flex items-center gap-1.5">
          <span class="size-2 rounded-full bg-destructive"></span>
          <span class="text-muted-foreground">High</span>
        </span>
        <span class="flex items-center gap-1.5">
          <span class="size-2 rounded-full bg-warning"></span>
          <span class="text-muted-foreground">Med</span>
        </span>
        <span class="flex items-center gap-1.5">
          <span class="size-2 rounded-full bg-success"></span>
          <span class="text-muted-foreground">Low</span>
        </span>
      </div>
    </div>

    <ExamplesCablesInfraStats :stats="stats" />

    <div class="rounded-lg border border-border bg-muted/50 p-3">
      <p class="text-xs text-muted-foreground">
        <strong>Undersea Infrastructure:</strong> Global submarine cable network
        with real-time risk scoring at chokepoints (Red Sea, Hormuz, Malacca,
        Taiwan Strait).
      </p>
    </div>
  </div>
</template>
