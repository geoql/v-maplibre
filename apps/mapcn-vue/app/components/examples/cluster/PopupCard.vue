<script setup lang="ts">
  import type { ClusterPopupCardProps } from '~/types/cluster';

  defineProps<ClusterPopupCardProps>();
</script>

<template>
  <div
    class="min-w-48 rounded-xl border border-border bg-popover/95 px-4 py-3 shadow-lg backdrop-blur-md"
  >
    <div class="flex items-center gap-3">
      <div
        class="flex size-8 items-center justify-center rounded-full bg-success/15"
      >
        <div class="size-2.5 rounded-full bg-success"></div>
      </div>
      <div class="flex-1">
        <p class="text-sm font-medium text-popover-foreground">
          Point #{{ pointId }}
        </p>
        <p class="text-xs text-muted-foreground">
          {{ coordinates[1].toFixed(4) }}°, {{ coordinates[0].toFixed(4) }}°
        </p>
      </div>
    </div>
  </div>
</template>
