<script setup lang="ts">
  import { VControlNavigation, VControlScale, VMap } from '@geoql/v-maplibre';
  import type {
    FloodMapContainerEmits,
    FloodMapContainerProps,
  } from '~/types/flood';

  defineProps<FloodMapContainerProps>();
  const emit = defineEmits<FloodMapContainerEmits>();
</script>

<template>
  <VMap
    :key="mapKey"
    :options="mapOptions"
    class="size-full"
    @loaded="emit('loaded', $event)"
  >
    <VControlNavigation position="top-right" />
    <VControlScale position="bottom-left" />
    <ExamplesFloodLegends
      :show-heatmap="showHeatmap"
      :show-scatterplot="showScatterplot"
      :gradient-legend-items="gradientLegendItems"
      :category-legend-items="categoryLegendItems"
    />
    <ExamplesFloodLayers
      :has-data="hasData"
      :raw-flood-points="rawFloodPoints"
      :show-heatmap="showHeatmap"
      :show-scatterplot="showScatterplot"
      :get-position="getPosition"
      :get-heatmap-weight="getHeatmapWeight"
      :get-radius="getRadius"
      :get-fill-color="getFillColor"
      :dot-stroke-color="dotStrokeColor"
      :heatmap-color-range="heatmapColorRange"
      @layer-click="emit('layerClick', $event)"
    />
    <ExamplesFloodPopup
      :selected-point="selectedPoint"
      :popup-options="popupOptions"
      :severity-label="severityLabel"
      :severity-color-class="severityColorClass"
      :formatted-area="formattedArea"
      @close="emit('closePopup')"
    />
  </VMap>
</template>

<style scoped>
  :deep(.flood-event-popup) {
    --popup-bg: color-mix(in oklch, var(--color-popover) 95%, transparent);
    z-index: 10 !important;
  }

  :deep(.flood-event-popup .maplibregl-popup-content) {
    background: var(--popup-bg);
    border: 1px solid var(--color-border);
    border-radius: 8px;
    padding: 8px 10px;
    box-shadow: 0 4px 20px rgb(0 0 0 / 0.15);
    backdrop-filter: blur(12px);
  }

  :deep(.flood-event-popup .maplibregl-popup-close-button) {
    color: var(--color-muted-foreground);
    font-size: 18px;
    padding: 4px 8px;
  }

  :deep(.flood-event-popup .maplibregl-popup-close-button:hover) {
    color: var(--color-foreground);
    background: transparent;
  }

  :deep(
    .flood-event-popup .maplibregl-popup-anchor-bottom .maplibregl-popup-tip
  ) {
    border-top-color: var(--popup-bg);
  }

  :deep(.flood-event-popup .maplibregl-popup-anchor-top .maplibregl-popup-tip) {
    border-bottom-color: var(--popup-bg);
  }

  :deep(
    .flood-event-popup .maplibregl-popup-anchor-left .maplibregl-popup-tip
  ) {
    border-right-color: var(--popup-bg);
  }

  :deep(
    .flood-event-popup .maplibregl-popup-anchor-right .maplibregl-popup-tip
  ) {
    border-left-color: var(--popup-bg);
  }
</style>
