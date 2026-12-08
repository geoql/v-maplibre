<script setup lang="ts">
  import type { PromapHoverPopupProps } from '~/types/promap';
  import {
    formatPrice,
    formatChange,
    formatPopulation,
  } from '~/composables/use-promap-data';

  defineProps<PromapHoverPopupProps>();
</script>

<template>
  <span class="promap-popup-label">
    {{ zip.city }}, {{ zip.state }} {{ zip.zip }}
  </span>
  <span v-if="viewMode === 'levels'" class="promap-popup-value">
    {{ formatPrice(zip.price) }}
  </span>
  <span v-else class="promap-popup-value">
    {{ formatChange(zip.priceChange) }}
  </span>
  <span v-if="zip.metro" class="promap-popup-detail">
    {{ zip.metro }}
  </span>
  <span class="promap-popup-detail">
    Pop: {{ formatPopulation(zip.population) }}
  </span>
</template>

<style>
  .promap-hover-popup {
    z-index: 10;
  }

  .promap-hover-popup .maplibregl-popup-content {
    background: var(--color-popover);
    color: var(--color-popover-foreground);
    border-radius: 8px;
    padding: 8px 12px;
    box-shadow: 0 4px 12px rgb(0 0 0 / 0.2);
    border: 1px solid var(--color-border);
  }

  .promap-hover-popup.maplibregl-popup-anchor-bottom .maplibregl-popup-tip {
    border-top-color: var(--color-popover);
  }

  .promap-hover-popup.maplibregl-popup-anchor-top .maplibregl-popup-tip {
    border-bottom-color: var(--color-popover);
  }

  .promap-hover-popup.maplibregl-popup-anchor-left .maplibregl-popup-tip {
    border-right-color: var(--color-popover);
  }

  .promap-hover-popup.maplibregl-popup-anchor-right .maplibregl-popup-tip {
    border-left-color: var(--color-popover);
  }

  .promap-popup-label {
    display: block;
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
  }

  .promap-popup-value {
    display: block;
    font-size: 16px;
    font-weight: 700;
  }

  .promap-popup-detail {
    display: block;
    font-size: 11px;
    opacity: 0.7;
  }
</style>
