<script setup lang="ts">
  /**
   * Generic XYZ raster / vector tile viewer (deck.gl TileLayer).
   *
   * @requires `@deck.gl/core`
   * @requires `@deck.gl/mapbox`
   * @requires `@deck.gl/geo-layers`
   *
   * Install with:
   * `pnpm add @deck.gl/core @deck.gl/mapbox @deck.gl/geo-layers`
   */
  import { onBeforeUnmount, watch } from 'vue';
  import { TileLayer } from '@deck.gl/geo-layers';
  import type { TileLayerProps } from '@deck.gl/geo-layers';
  import type { Color, PickingInfo, Layer } from '@deck.gl/core';
  import { injectStrict, MapKey } from '../../../utils';
  import { useDeckOverlay } from '../_shared/use-deck-overlay';

  interface TileData {
    x: number;
    y: number;
    z: number;
    url: string;
    signal: AbortSignal;
    bbox: {
      west: number;
      north: number;
      east: number;
      south: number;
    };
  }

  interface Props {
    id: string;
    data?: string | string[] | ((tileData: TileData) => Promise<unknown>);
    getTileData?: (tileData: TileData) => Promise<unknown>;
    renderSubLayers?: (props: object) => Layer | Layer[] | null;
    tileSize?: number;
    maxZoom?: number;
    minZoom?: number;
    maxCacheSize?: number;
    maxCacheByteSize?: number;
    refinementStrategy?: 'best-available' | 'no-overlap' | 'never';
    zRange?: [number, number];
    maxRequests?: number;
    extent?: [number, number, number, number];
    loadOptions?: object;
    zoomOffset?: number;
    opacity?: number;
    visible?: boolean;
    pickable?: boolean;
    autoHighlight?: boolean;
    highlightColor?: Color;
    beforeId?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    tileSize: 512,
    minZoom: 0,
    refinementStrategy: 'best-available',
    maxRequests: 6,
    zoomOffset: 0,
    opacity: 1,
    visible: true,
    pickable: false,
    autoHighlight: false,
  });

  const emit = defineEmits<{
    click: [info: PickingInfo];
    hover: [info: PickingInfo];
    viewportLoad: [tiles: unknown[]];
    tileLoad: [tile: unknown];
    tileUnload: [tile: unknown];
    tileError: [error: Error, tile: unknown];
  }>();

  const map = injectStrict(MapKey);
  const { addLayer, removeLayer, updateLayer } = useDeckOverlay(map);

  const createLayer = () => {
    // Only forward optional props that are actually set. deck.gl copies every
    // own prop onto the layer's props instance, which shadows the layer's
    // `defaultProps`. Passing `undefined` therefore does NOT fall back to the
    // default: `maxCacheByteSize: undefined` made Tileset2D believe byte-size
    // caching was enabled (it only checks `!== null`) and it then read
    // `tile.byteLength` off an ImageBitmap, which has no such property —
    // deck.gl logged "byteLength not defined in tile data" on every tile.
    return new TileLayer({
      id: props.id,
      data: props.data,
      renderSubLayers: props.renderSubLayers,
      tileSize: props.tileSize,
      maxZoom: props.maxZoom,
      minZoom: props.minZoom,
      refinementStrategy: props.refinementStrategy,
      maxRequests: props.maxRequests,
      zoomOffset: props.zoomOffset,
      opacity: props.opacity,
      visible: props.visible,
      pickable: props.pickable,
      autoHighlight: props.autoHighlight,
      onClick: (info: PickingInfo) => emit('click', info),
      onHover: (info: PickingInfo) => emit('hover', info),
      onViewportLoad: (tiles: unknown[]) => emit('viewportLoad', tiles),
      onTileLoad: (tile: unknown) => emit('tileLoad', tile),
      onTileUnload: (tile: unknown) => emit('tileUnload', tile),
      onTileError: (error: Error, tile: unknown) =>
        emit('tileError', error, tile),
      ...(props.getTileData !== undefined && {
        getTileData: props.getTileData,
      }),
      ...(props.maxCacheSize !== undefined && {
        maxCacheSize: props.maxCacheSize,
      }),
      ...(props.maxCacheByteSize !== undefined && {
        maxCacheByteSize: props.maxCacheByteSize,
      }),
      ...(props.zRange !== undefined && { zRange: props.zRange }),
      ...(props.extent !== undefined && { extent: props.extent }),
      ...(props.loadOptions !== undefined && {
        loadOptions: props.loadOptions,
      }),
      ...(props.highlightColor !== undefined && {
        highlightColor: props.highlightColor,
      }),
      ...(props.beforeId !== undefined && { beforeId: props.beforeId }),
    } as TileLayerProps);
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
      () => props.tileSize,
      () => props.maxZoom,
      () => props.minZoom,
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
