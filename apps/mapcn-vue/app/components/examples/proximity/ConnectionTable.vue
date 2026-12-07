<script setup lang="ts">
  import type { ProximityConnectionTableProps } from '~/types/proximity';

  defineProps<ProximityConnectionTableProps>();
</script>

<template>
  <div class="border-t pb-2">
    <div class="flex items-center justify-between px-4 py-2">
      <span class="text-xs font-medium">
        {{ visibleConnections.length }} connections
      </span>
      <div
        v-if="distancesLoading"
        class="flex items-center gap-1 text-xs text-muted-foreground"
      >
        <Icon name="lucide:loader-2" class="size-3 animate-spin" />
        Loading...
      </div>
      <div v-else-if="distancesError" class="text-xs text-destructive">
        {{ distancesError }}
      </div>
    </div>
    <div v-if="visibleConnections.length > 0" class="max-h-32 overflow-y-auto">
      <table class="w-full text-xs">
        <thead class="sticky top-0 bg-background/95">
          <tr class="border-b">
            <th class="px-3 py-1 text-left font-medium">From</th>
            <th class="px-3 py-1 text-left font-medium">To</th>
            <th class="px-3 py-1 text-right font-medium">Dist</th>
            <th class="px-3 py-1 text-right font-medium">Time</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="conn in visibleConnections"
            :key="`${conn.from.id}-${conn.to.id}`"
            class="border-b last:border-0"
          >
            <td class="px-3 py-1">{{ conn.from.name }}</td>
            <td class="px-3 py-1">{{ conn.to.name }}</td>
            <td class="px-3 py-1 text-right tabular-nums">
              {{ conn.distance.toFixed(1) }} km
            </td>
            <td class="px-3 py-1 text-right text-muted-foreground tabular-nums">
              {{ formatDuration(conn.duration) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
