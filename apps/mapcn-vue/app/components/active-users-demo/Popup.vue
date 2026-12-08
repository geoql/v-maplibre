<script setup lang="ts">
  import { VPopup } from '@geoql/v-maplibre';
  import type { ActiveUsersDemoPopupProps } from '~/types/components';

  defineProps<ActiveUsersDemoPopupProps>();
</script>

<template>
  <VPopup
    :coordinates="city.coordinates"
    :options="{
      closeButton: false,
      closeOnClick: false,
      offset: 15,
      className: 'active-users-popup',
    }"
  >
    <div class="text-center">
      <div
        class="text-2xs font-medium tracking-wider text-muted-foreground uppercase"
      >
        {{ city.city }}
      </div>
      <div
        class="font-mono text-2xl/tight font-medium tabular-nums text-primary"
      >
        {{ city.weight.toLocaleString() }}
      </div>
      <div class="text-2xs tracking-wider text-muted-foreground">
        active users
      </div>
    </div>
  </VPopup>
</template>

<style>
  .maplibregl-popup.active-users-popup {
    z-index: 100 !important;
  }

  .maplibregl-popup.active-users-popup .maplibregl-popup-content {
    padding: 0.625rem 0.875rem !important;
    background: var(--color-background) !important;
    border: none !important;
    border-radius: var(--radius) !important;
    box-shadow:
      0 10px 15px -3px rgb(0 0 0 / 0.1),
      0 4px 6px -4px rgb(0 0 0 / 0.1) !important;
    overflow: visible !important;
  }

  .active-users-popup.maplibregl-popup-anchor-top-left
    .maplibregl-popup-content {
    border-top-left-radius: 0 !important;
  }

  .active-users-popup.maplibregl-popup-anchor-top-right
    .maplibregl-popup-content {
    border-top-right-radius: 0 !important;
  }

  .active-users-popup.maplibregl-popup-anchor-bottom-left
    .maplibregl-popup-content {
    border-bottom-left-radius: 0 !important;
  }

  .active-users-popup.maplibregl-popup-anchor-bottom-right
    .maplibregl-popup-content {
    border-bottom-right-radius: 0 !important;
  }

  .active-users-popup.maplibregl-popup-anchor-bottom .maplibregl-popup-tip,
  .active-users-popup.maplibregl-popup-anchor-bottom-left .maplibregl-popup-tip,
  .active-users-popup.maplibregl-popup-anchor-bottom-right
    .maplibregl-popup-tip {
    border-top-color: var(--color-background) !important;
  }

  .active-users-popup.maplibregl-popup-anchor-top .maplibregl-popup-tip,
  .active-users-popup.maplibregl-popup-anchor-top-left .maplibregl-popup-tip,
  .active-users-popup.maplibregl-popup-anchor-top-right .maplibregl-popup-tip {
    border-bottom-color: var(--color-background) !important;
  }

  .active-users-popup.maplibregl-popup-anchor-left .maplibregl-popup-tip {
    border-right-color: var(--color-background) !important;
  }

  .active-users-popup.maplibregl-popup-anchor-right .maplibregl-popup-tip {
    border-left-color: var(--color-background) !important;
  }
</style>
