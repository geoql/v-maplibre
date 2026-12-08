<script setup lang="ts">
  import type { GoogleFloodGaugePopupProps } from '~/types/flood';

  defineProps<GoogleFloodGaugePopupProps>();
</script>

<template>
  <div class="space-y-1 p-1">
    <ExamplesGoogleFloodSeverityBadge :severity="gauge.severity" size="md" />
    <p class="text-sm font-semibold text-popover-foreground">
      {{ gauge.stationName }}
      <span
        v-if="gauge.hasInundationMap"
        class="ml-1 inline-block size-1.5 rounded-full bg-primary align-middle"
        title="Inundation map loaded"
      />
    </p>
    <ExamplesGoogleFloodGaugeMeta :gauge="gauge" />
  </div>
</template>

<style>
  .flood-gauge-popup {
    z-index: 100 !important;
  }

  .flood-gauge-popup .maplibregl-popup-content {
    background: color-mix(in oklch, var(--color-popover) 95%, transparent);
    border: 1px solid var(--color-border);
    border-radius: 8px;
    padding: 8px 10px;
    box-shadow: 0 4px 20px rgb(0 0 0 / 0.15);
    backdrop-filter: blur(12px);
  }

  .flood-gauge-popup.maplibregl-popup-anchor-bottom .maplibregl-popup-tip {
    border-top-color: color-mix(
      in oklch,
      var(--color-popover) 95%,
      transparent
    );
  }

  .flood-gauge-popup.maplibregl-popup-anchor-top .maplibregl-popup-tip {
    border-bottom-color: color-mix(
      in oklch,
      var(--color-popover) 95%,
      transparent
    );
  }

  .flood-gauge-popup.maplibregl-popup-anchor-left .maplibregl-popup-tip {
    border-right-color: color-mix(
      in oklch,
      var(--color-popover) 95%,
      transparent
    );
  }

  .flood-gauge-popup.maplibregl-popup-anchor-right .maplibregl-popup-tip {
    border-left-color: color-mix(
      in oklch,
      var(--color-popover) 95%,
      transparent
    );
  }

  .flood-gauge-popup .maplibregl-popup-close-button {
    color: var(--color-muted-foreground);
    font-size: 18px;
    top: 4px;
    right: 4px;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    line-height: 1;
  }

  .flood-gauge-popup .maplibregl-popup-close-button:hover {
    color: var(--color-foreground);
    background: var(--color-muted);
  }
</style>
