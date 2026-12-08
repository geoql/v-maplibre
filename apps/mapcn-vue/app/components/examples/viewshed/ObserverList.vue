<script setup lang="ts">
  import type {
    ViewshedObserverListEmits,
    ViewshedObserverListProps,
  } from '~/types/defense-viewshed';

  defineProps<ViewshedObserverListProps>();

  const emit = defineEmits<ViewshedObserverListEmits>();
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">
      Observers
      <span class="text-muted-foreground">
        ({{ observers.length }}/{{ maxObservers }})
      </span>
    </h3>
    <div class="space-y-1">
      <div
        v-for="obs in observers"
        :key="obs.id"
        class="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
      >
        <span class="size-2.5 shrink-0 rounded-full bg-warning"></span>
        <span class="font-mono font-bold">{{ obs.label }}</span>
        <span class="ml-auto rounded-full bg-muted px-1.5 py-0.5 text-2xs">
          {{ obs.heightM }}m
        </span>
        <button
          class="ml-1 rounded p-0.5 text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
          @click="emit('remove', obs.id)"
        >
          <Icon name="lucide:x" class="size-3" />
        </button>
      </div>
      <p
        v-if="observers.length === 0"
        class="px-2.5 py-2 text-xs text-muted-foreground"
      >
        Click map to place observers
      </p>
    </div>
  </div>
</template>
