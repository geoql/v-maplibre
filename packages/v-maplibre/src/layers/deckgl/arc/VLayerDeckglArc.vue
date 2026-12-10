<script setup lang="ts">
  /**
   * Render curved 3D arcs between coordinate pairs.
   *
   * @requires `@deck.gl/core`
   * @requires `@deck.gl/mapbox`
   * @requires `@deck.gl/layers`
   *
   * Install with:
   * `pnpm add @deck.gl/core @deck.gl/mapbox @deck.gl/layers`
   */
  import { onBeforeUnmount, watch } from 'vue';
  import { ArcLayer } from '@deck.gl/layers';
  import type { ArcLayerProps } from '@deck.gl/layers';
  import type { Color, PickingInfo, Position } from '@deck.gl/core';
  import { injectStrict, MapKey } from '../../../utils';
  import { useDeckOverlay } from '../_shared/use-deck-overlay';

  type Accessor<In, Out> = Out | ((object: In) => Out);

  interface Props<D = unknown> {
    id: string;
    data: D[] | string | Promise<D[]>;
    getSourcePosition: Accessor<D, Position>;
    getTargetPosition: Accessor<D, Position>;
    getSourceColor?: Accessor<D, Color>;
    getTargetColor?: Accessor<D, Color>;
    getWidth?: Accessor<D, number>;
    getHeight?: Accessor<D, number>;
    getTilt?: Accessor<D, number>;
    greatCircle?: boolean;
    numSegments?: number;
    widthUnits?: 'meters' | 'common' | 'pixels';
    widthScale?: number;
    widthMinPixels?: number;
    widthMaxPixels?: number;
    opacity?: number;
    visible?: boolean;
    pickable?: boolean;
    autoHighlight?: boolean;
    highlightColor?: Color;
    beforeId?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    greatCircle: false,
    numSegments: 50,
    widthUnits: 'pixels',
    widthScale: 1,
    widthMinPixels: 0,
    widthMaxPixels: Number.MAX_SAFE_INTEGER,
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
    return new ArcLayer({
      id: props.id,
      data: props.data,
      getSourcePosition: props.getSourcePosition,
      getTargetPosition: props.getTargetPosition,
      getSourceColor: props.getSourceColor ?? [255, 140, 0],
      getTargetColor: props.getTargetColor ?? [0, 200, 255],
      getWidth: props.getWidth ?? 1,
      getHeight: props.getHeight ?? 1,
      getTilt: props.getTilt ?? 0,
      greatCircle: props.greatCircle,
      numSegments: props.numSegments,
      widthUnits: props.widthUnits,
      widthScale: props.widthScale,
      widthMinPixels: props.widthMinPixels,
      widthMaxPixels: props.widthMaxPixels,
      opacity: props.opacity,
      visible: props.visible,
      pickable: props.pickable,
      autoHighlight: props.autoHighlight,
      highlightColor: props.highlightColor,
      beforeId: props.beforeId,
      onClick: (info: PickingInfo) => emit('click', info),
      onHover: (info: PickingInfo) => emit('hover', info),
    } as ArcLayerProps);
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
      () => props.getSourcePosition,
      () => props.getTargetPosition,
      () => props.getSourceColor,
      () => props.getTargetColor,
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
