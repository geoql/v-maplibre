<script setup lang="ts">
  /**
   * Instance a single 3D mesh (GLTF / OBJ) at many positions.
   *
   * @requires `@deck.gl/core`
   * @requires `@deck.gl/mapbox`
   * @requires `@deck.gl/mesh-layers`
   *
   * Install with:
   * `pnpm add @deck.gl/core @deck.gl/mapbox @deck.gl/mesh-layers`
   */
  import { onBeforeUnmount, watch } from 'vue';
  import { SimpleMeshLayer } from '@deck.gl/mesh-layers';
  import type { SimpleMeshLayerProps } from '@deck.gl/mesh-layers';
  import type { Color, PickingInfo, Position } from '@deck.gl/core';
  import { injectStrict, MapKey } from '../../../utils';
  import { useDeckOverlay } from '../_shared/use-deck-overlay';

  type Accessor<In, Out> = Out | ((object: In) => Out);

  interface Props<D = unknown> {
    id: string;
    data: D[] | string | Promise<D[]>;
    mesh: string | object;
    getPosition: Accessor<D, Position>;
    getColor?: Accessor<D, Color>;
    getOrientation?: Accessor<D, [number, number, number]>;
    getScale?: Accessor<D, [number, number, number] | number>;
    getTranslation?: Accessor<D, [number, number, number]>;
    getTransformMatrix?: Accessor<D, number[]>;
    texture?: string | object;
    sizeScale?: number;
    wireframe?: boolean;
    material?: boolean | object;
    loaders?: object[];
    loadOptions?: object;
    opacity?: number;
    visible?: boolean;
    pickable?: boolean;
    autoHighlight?: boolean;
    highlightColor?: Color;
    beforeId?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    sizeScale: 1,
    wireframe: false,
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
    // Build layer props object, excluding undefined optional props to avoid deck.gl bugs
    // where it tries to call undefined as a function (e.g., getTransformMatrix)
    const layerProps = {
      id: props.id,
      data: props.data,
      mesh: props.mesh,
      getPosition: props.getPosition,
      getColor: props.getColor ?? [255, 255, 255, 255],
      getOrientation: props.getOrientation ?? [0, 0, 0],
      getScale: props.getScale ?? [1, 1, 1],
      getTranslation: props.getTranslation ?? [0, 0, 0],
      sizeScale: props.sizeScale,
      wireframe: props.wireframe,
      opacity: props.opacity,
      visible: props.visible,
      pickable: props.pickable,
      autoHighlight: props.autoHighlight,
      onClick: (info: PickingInfo) => emit('click', info),
      onHover: (info: PickingInfo) => emit('hover', info),
      // Only include optional props if defined
      ...(props.getTransformMatrix !== undefined && {
        getTransformMatrix: props.getTransformMatrix,
      }),
      ...(props.texture !== undefined && { texture: props.texture }),
      ...(props.material !== undefined && { material: props.material }),
      ...(props.loaders !== undefined && { loaders: props.loaders }),
      ...(props.loadOptions !== undefined && {
        loadOptions: props.loadOptions,
      }),
      ...(props.highlightColor !== undefined && {
        highlightColor: props.highlightColor,
      }),
      ...(props.beforeId !== undefined && { beforeId: props.beforeId }),
    };

    return new SimpleMeshLayer(layerProps as SimpleMeshLayerProps);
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
      () => props.mesh,
      () => props.getPosition,
      () => props.getColor,
      () => props.getOrientation,
      () => props.getScale,
      () => props.sizeScale,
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
