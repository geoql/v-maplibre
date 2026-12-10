<script setup lang="ts">
  /**
   * Generate contour lines or isobands from point aggregations.
   *
   * @requires `@deck.gl/core`
   * @requires `@deck.gl/mapbox`
   * @requires `@deck.gl/aggregation-layers`
   *
   * Install with:
   * `pnpm add @deck.gl/core @deck.gl/mapbox @deck.gl/aggregation-layers`
   */
  import { onBeforeUnmount, watch } from 'vue';
  import { ContourLayer } from '@deck.gl/aggregation-layers';
  import type { Color, PickingInfo, Position } from '@deck.gl/core';
  import { injectStrict, MapKey } from '../../../utils';
  import { useDeckOverlay } from '../_shared/use-deck-overlay';

  type Accessor<In, Out> = Out | ((object: In) => Out);

  interface ContourDefinition {
    threshold: number | [number, number];
    color?: Color;
    strokeWidth?: number;
    zIndex?: number;
  }

  interface Props<D = unknown> {
    id: string;
    data: D[] | string | Promise<D[]>;
    getPosition: Accessor<D, Position>;
    getWeight?: Accessor<D, number>;
    cellSize?: number;
    contours: ContourDefinition[];
    gpuAggregation?: boolean;
    aggregation?: 'SUM' | 'MEAN' | 'MIN' | 'MAX';
    zOffset?: number;
    opacity?: number;
    visible?: boolean;
    pickable?: boolean;
    autoHighlight?: boolean;
    highlightColor?: Color;
    beforeId?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    cellSize: 1000,
    gpuAggregation: false,
    aggregation: 'SUM',
    zOffset: 0.005,
    opacity: 1,
    visible: true,
    pickable: true,
    autoHighlight: false,
  });

  const emit = defineEmits<{
    click: [info: PickingInfo];
    hover: [info: PickingInfo];
  }>();

  const map = injectStrict(MapKey);
  const { addLayer, removeLayer, updateLayer } = useDeckOverlay(map);

  const createLayer = () => {
    return new ContourLayer({
      id: props.id,
      data: props.data,
      getPosition: props.getPosition,
      getWeight: props.getWeight ?? 1,
      cellSize: props.cellSize,
      contours: props.contours,
      gpuAggregation: props.gpuAggregation,
      aggregation: props.aggregation,
      zOffset: props.zOffset,
      opacity: props.opacity,
      visible: props.visible,
      pickable: props.pickable,
      autoHighlight: props.autoHighlight,
      highlightColor: props.highlightColor,
      beforeId: props.beforeId,
      onClick: (info: PickingInfo) => emit('click', info),
      onHover: (info: PickingInfo) => emit('hover', info),
    } as unknown as ConstructorParameters<typeof ContourLayer>[0]);
  };

  const initializeLayer = () => {
    addLayer(createLayer());
  };

  watch(
    map,
    (mapInstance) => {
      if (!mapInstance) return;
      // Register unconditionally once the map exists. addLayer() routes through
      // useDeckOverlay's initOverlay(), which robustly waits for style.load via
      // its own once-listener + polling. Gating here on isStyleLoaded() was racy:
      // if style.load already fired before this watch ran, the one-shot
      // .once('style.load') never fired and the layer was never registered.
      initializeLayer();
    },
    { immediate: true },
  );

  watch(
    [
      () => props.data,
      () => props.getPosition,
      () => props.cellSize,
      () => props.contours,
      () => props.opacity,
      () => props.visible,
    ],
    () => updateLayer(props.id, createLayer()),
    { deep: true },
  );

  onBeforeUnmount(() => {
    removeLayer(props.id);
  });
</script>

<template>
  <slot></slot>
</template>
