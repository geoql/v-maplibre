<script setup lang="ts">
  import { computed, ref, watch, inject, onMounted, onUnmounted } from 'vue';
  import { MapKey, injectStrict } from '../../utils';
  import type { PaintPropertyName } from '../../utils';
  import { DeckLayersKey } from '../../layers/deckgl/_shared/deckOverlayContext';
  import { useMapControl } from '../_shared';
  import { createCustomOpacityWarning, isCustomLayer } from './custom-layer';
  import type {
    ControlPlacement,
    LayerControlAdapter,
    LayerType,
  } from './types';

  const props = withDefaults(
    defineProps<{
      layerId: string;
      /** A map corner, or `'inline'` to render in place (inside a panel). */
      position?: ControlPlacement;
      visible?: boolean;
      /** 0-1. When unset: `adapter.getOpacity()`, else 1. */
      opacity?: number;
      title?: string;
      layerType?: LayerType;
      /** Drives layers the control cannot reach itself (custom layers). */
      adapter?: LayerControlAdapter;
    }>(),
    {
      position: 'top-right',
      visible: true,
      opacity: undefined,
      title: 'Layer Control',
      layerType: undefined,
      adapter: undefined,
    },
  );

  const emit = defineEmits<{
    'visibility-change': [visible: boolean];
    'opacity-change': [opacity: number];
    'update:visible': [visible: boolean];
    'update:opacity': [opacity: number];
  }>();

  const map = injectStrict(MapKey);
  const deckLayers = inject(DeckLayersKey, null);
  const containerRef = ref<HTMLElement | null>(null);
  const isVisible = ref(props.visible);
  const currentOpacity = ref(
    props.opacity ?? props.adapter?.getOpacity?.() ?? 1,
  );
  const warnCustomOpacity = createCustomOpacityWarning('VControlLayer');
  const toggleClass = computed(() => ({ 'is-hidden': !isVisible.value }));

  useMapControl(map, containerRef, props.position);

  // Function to detect layer type (called fresh each time, not cached)
  const getLayerType = (): LayerType | null => {
    if (props.layerType) return props.layerType;
    if (!map.value) return null;
    const maplibreLayer = map.value.getLayer(props.layerId);
    if (maplibreLayer) {
      return isCustomLayer(map.value, props.layerId) ? 'custom' : 'maplibre';
    }
    if (deckLayers) {
      const layers = deckLayers.getLayers();
      const deckLayer = (layers as Array<{ id: string }>).find(
        (l) => l.id === props.layerId,
      );
      if (deckLayer) return 'deckgl';
    }
    return null;
  };

  const getOpacityProperty = (): PaintPropertyName | null => {
    if (!map.value || getLayerType() !== 'maplibre') return null;

    const layer = map.value.getLayer(props.layerId);
    if (!layer) return null;

    switch (layer.type) {
      case 'fill':
        return 'fill-opacity';
      case 'line':
        return 'line-opacity';
      case 'circle':
        return 'circle-opacity';
      case 'symbol':
        return 'icon-opacity';
      case 'raster':
        return 'raster-opacity';
      default:
        return null;
    }
  };

  const updateVisibility = (visible: boolean) => {
    const layerType = getLayerType();

    if (props.adapter?.setVisible) {
      props.adapter.setVisible(visible);
    } else if (layerType === 'maplibre' || layerType === 'custom') {
      if (!map.value) return;
      const layer = map.value.getLayer(props.layerId);
      if (!layer) {
        console.warn(`MapLibre layer not found: ${props.layerId}`);
        return;
      }
      map.value.setLayoutProperty(
        props.layerId,
        'visibility',
        visible ? 'visible' : 'none',
      );
    } else if (layerType === 'deckgl') {
      if (!deckLayers) {
        console.warn(
          `deck.gl overlay not available for layer: ${props.layerId}`,
        );
        return;
      }
      const layers = deckLayers.getLayers();
      const existingLayer = (
        layers as Array<{ id: string; clone?: (props: object) => unknown }>
      ).find((l) => l.id === props.layerId);
      if (!existingLayer) {
        console.warn(`deck.gl layer not found: ${props.layerId}`);
        return;
      }
      if (typeof existingLayer.clone === 'function') {
        const updatedLayer = existingLayer.clone({ visible });
        deckLayers.updateLayer(props.layerId, updatedLayer);
      }
    } else {
      console.warn(`Layer not found in MapLibre or deck.gl: ${props.layerId}`);
      return;
    }

    emit('visibility-change', visible);
    emit('update:visible', visible);
  };

  const updateOpacity = (opacity: number) => {
    const layerType = getLayerType();

    if (props.adapter?.setOpacity) {
      props.adapter.setOpacity(opacity);
    } else if (layerType === 'custom') {
      warnCustomOpacity(props.layerId);
    } else if (layerType === 'maplibre') {
      const opacityProp = getOpacityProperty();
      if (!map.value || !opacityProp) return;
      const layer = map.value.getLayer(props.layerId);
      if (!layer) {
        console.warn(`MapLibre layer not found: ${props.layerId}`);
        return;
      }
      map.value.setPaintProperty(props.layerId, opacityProp, opacity);
    } else if (layerType === 'deckgl') {
      if (!deckLayers) {
        console.warn(
          `deck.gl overlay not available for layer: ${props.layerId}`,
        );
        return;
      }
      const layers = deckLayers.getLayers();
      const existingLayer = (
        layers as Array<{ id: string; clone?: (props: object) => unknown }>
      ).find((l) => l.id === props.layerId);
      if (!existingLayer) {
        console.warn(`deck.gl layer not found: ${props.layerId}`);
        return;
      }
      if (typeof existingLayer.clone === 'function') {
        const updatedLayer = existingLayer.clone({ opacity });
        deckLayers.updateLayer(props.layerId, updatedLayer);
      }
    } else {
      console.warn(`Layer not found in MapLibre or deck.gl: ${props.layerId}`);
      return;
    }

    emit('opacity-change', opacity);
    emit('update:opacity', opacity);
  };

  const toggleVisibility = () => {
    isVisible.value = !isVisible.value;
  };

  const handleOpacityInput = (event: Event) => {
    const target = event.target as HTMLInputElement;
    currentOpacity.value = Number(target.value) / 100;
  };

  watch(isVisible, (newValue) => {
    updateVisibility(newValue);
  });

  watch(currentOpacity, (newValue) => {
    updateOpacity(newValue);
  });

  watch(
    () => props.visible,
    (newValue) => {
      isVisible.value = newValue;
    },
  );

  watch(
    () => props.opacity,
    (newValue) => {
      if (newValue !== undefined) currentOpacity.value = newValue;
    },
  );

  let retryTimer: ReturnType<typeof setTimeout> | undefined;

  // Wait for layer to be available, then apply initial settings
  onMounted(() => {
    let applied = false;

    const checkAndApply = () => {
      if (applied) return true;
      // Use function directly to get fresh result (not cached computed)
      const layerType = getLayerType();
      if (layerType || props.adapter) {
        applied = true;
        updateVisibility(isVisible.value);
        updateOpacity(currentOpacity.value);
        return true;
      }
      return false;
    };

    // Try immediately
    if (checkAndApply()) return;

    // If layer not found, retry with increasing intervals
    // Total wait: ~10 seconds (enough for data fetching)
    const delays = [100, 200, 300, 500, 500, 1000, 1000, 1000, 2000, 3000];
    let index = 0;

    const retry = () => {
      if (checkAndApply() || index >= delays.length) return;
      retryTimer = setTimeout(() => {
        index++;
        retry();
      }, delays[index]);
    };

    retry();
  });

  onUnmounted(() => {
    if (retryTimer !== undefined) clearTimeout(retryTimer);
  });
</script>

<template>
  <div
    ref="containerRef"
    class="v-layer-control"
    :class="{ 'is-inline': position === 'inline' }"
  >
    <div class="v-layer-control-header">
      <span class="v-layer-control-title">{{ title }}</span>
      <button
        type="button"
        class="v-layer-control-toggle"
        :class="toggleClass"
        :aria-pressed="isVisible"
        :title="isVisible ? 'Hide layer' : 'Show layer'"
        @click="toggleVisibility"
      >
        <svg
          v-if="isVisible"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
        >
          <path
            d="M8 3C4.5 3 1.5 5.5 0.5 8C1.5 10.5 4.5 13 8 13C11.5 13 14.5 10.5 15.5 8C14.5 5.5 11.5 3 8 3Z"
            stroke="currentColor"
            stroke-width="1.25"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <circle
            cx="8"
            cy="8"
            r="2.5"
            stroke="currentColor"
            stroke-width="1.25"
          />
        </svg>
        <svg v-else width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path
            d="M2 2L14 14M6.5 6.5C5.9 7.1 5.5 7.9 5.5 8.8C5.5 10.4 6.9 11.5 8 11.5C8.9 11.5 9.7 11.1 10.3 10.5M8 3C4.5 3 1.5 5.5 0.5 8C1 9.2 1.8 10.3 2.8 11.2M13.2 11.2C14.2 10.3 15 9.2 15.5 8C14.5 5.5 11.5 3 8 3"
            stroke="currentColor"
            stroke-width="1.25"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>

    <div class="v-layer-control-slider-row">
      <input
        type="range"
        min="0"
        max="100"
        :value="Math.round(currentOpacity * 100)"
        class="v-layer-control-slider"
        :disabled="!isVisible"
        @input="handleOpacityInput"
      />
      <span class="v-layer-control-value"
        >{{ Math.round(currentOpacity * 100) }}%</span
      >
    </div>

    <slot></slot>
  </div>
</template>

<style>
  .v-layer-control {
    min-width: 140px;
    max-width: 280px;
    margin: 10px;
    background: var(--color-card, #fff);
    border-radius: var(--radius, 0.5rem);
    border: 1px solid var(--color-border, #e5e7eb);
    box-shadow:
      0 1px 3px 0 rgb(0 0 0 / 0.1),
      0 1px 2px -1px rgb(0 0 0 / 0.1);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: 12px;
    overflow: hidden;
    padding: 8px 10px;
    /* Required: MapLibre control containers have pointer-events:none */
    pointer-events: auto;
  }

  .v-layer-control-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 8px;
  }

  .v-layer-control-title {
    font-weight: 500;
    font-size: 11px;
    color: var(--color-card-foreground, #111827);
    line-height: 1.2;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }

  .v-layer-control-toggle {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    padding: 0;
    border: none;
    border-radius: calc(var(--radius, 0.5rem) - 2px);
    background: transparent;
    color: var(--color-foreground, #374151);
    cursor: pointer;
    transition:
      background 0.15s ease,
      color 0.15s ease;
    flex-shrink: 0;
  }

  .v-layer-control-toggle svg {
    width: 14px;
    height: 14px;
  }

  .v-layer-control-toggle:hover {
    background: var(--color-accent, #f3f4f6);
  }

  .v-layer-control-toggle.is-hidden {
    color: var(--color-muted-foreground, #9ca3af);
  }

  .v-layer-control-toggle:focus {
    outline: none;
  }

  .v-layer-control-toggle:focus-visible {
    outline: 2px solid var(--color-primary, #3b82f6);
    outline-offset: -2px;
  }

  .v-layer-control-slider-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .v-layer-control-slider {
    flex: 1;
    height: 3px;
    border-radius: 2px;
    background: var(--color-secondary, #e5e7eb);
    cursor: pointer;
    -webkit-appearance: none;
    appearance: none;
  }

  .v-layer-control-slider:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .v-layer-control-value {
    font-size: 10px;
    font-weight: 500;
    color: var(--color-muted-foreground, #6b7280);
    font-variant-numeric: tabular-nums;
    min-width: 28px;
    text-align: right;
  }

  .v-layer-control-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--color-primary, #3b82f6);
    cursor: pointer;
    border: 2px solid #fff;
    box-shadow: 0 1px 3px rgb(0 0 0 / 0.2);
  }

  .v-layer-control-slider::-moz-range-thumb {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--color-primary, #3b82f6);
    cursor: pointer;
    border: 2px solid #fff;
    box-shadow: 0 1px 3px rgb(0 0 0 / 0.2);
  }

  .v-layer-control-slider:disabled::-webkit-slider-thumb {
    cursor: not-allowed;
  }

  .v-layer-control-slider:disabled::-moz-range-thumb {
    cursor: not-allowed;
  }

  .v-layer-control-slider:focus {
    outline: none;
  }

  .v-layer-control-slider:focus::-webkit-slider-thumb {
    box-shadow: 0 0 0 3px
      color-mix(in srgb, var(--color-primary, #3b82f6) 20%, transparent);
  }

  .v-layer-control.is-inline {
    min-width: 0;
    max-width: none;
    margin: 0;
  }
</style>
