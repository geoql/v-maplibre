<script setup lang="ts">
  import { VPopup } from '@geoql/v-maplibre';
  import type { FloodPopupEmits, FloodPopupProps } from '~/types/flood';

  defineProps<FloodPopupProps>();
  const emit = defineEmits<FloodPopupEmits>();
</script>

<template>
  <VPopup
    v-if="selectedPoint"
    :coordinates="selectedPoint.coordinates"
    :options="popupOptions"
    @close="emit('close')"
  >
    <div class="space-y-2 p-1">
      <div class="flex items-center gap-2">
        <span
          class="size-2.5 shrink-0 rounded-full"
          :class="severityColorClass"
        ></span>
        <span class="text-sm font-semibold text-popover-foreground">
          {{ severityLabel }} flood
        </span>
      </div>
      <p class="text-xs text-muted-foreground">
        <template v-if="selectedPoint.locationLoading">
          <Icon
            name="lucide:loader-2"
            class="mr-1 inline size-3 animate-spin"
          />
          Locating...
        </template>
        <template v-else-if="selectedPoint.locationName">
          {{ selectedPoint.locationName }}
        </template>
        <template v-else>
          {{ selectedPoint.coordinates[1].toFixed(4) }}°,
          {{ selectedPoint.coordinates[0].toFixed(4) }}°
        </template>
      </p>
      <div class="grid grid-cols-3 gap-2 text-xs">
        <div>
          <p class="text-muted-foreground">Area</p>
          <p class="font-medium text-popover-foreground">
            {{ formattedArea }}
          </p>
        </div>
        <div>
          <p class="text-muted-foreground">Severity</p>
          <p class="font-medium text-popover-foreground">
            {{ severityLabel }}
          </p>
        </div>
        <div>
          <p class="text-muted-foreground">Year</p>
          <p class="font-medium text-popover-foreground">
            {{ selectedPoint.year }}
          </p>
        </div>
      </div>
      <div class="border-t border-border pt-1.5">
        <a
          href="https://sites.research.google/floods/"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1 text-caption text-primary transition-colors hover:text-primary/80"
        >
          <Icon name="lucide:external-link" class="size-3" />
          Google Flood Hub
        </a>
      </div>
    </div>
  </VPopup>
</template>
