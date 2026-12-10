<script setup lang="ts">
  /**
   * Render extruded (3D) polygons from an Apache Arrow `Table` or
   * `RecordBatch` containing GeoArrow polygon geometries (extension type
   * `geoarrow.polygon` or `geoarrow.multipolygon`).
   *
   * Wraps deck.gl's stock `SolidPolygonLayer`. The wrapper flattens
   * multi-polygons into per-ring arrays extracted from the Arrow column — no
   * GeoJSON parse pass, no `@geoarrow/deck.gl-geoarrow` runtime dependency.
   *
   * @requires `@deck.gl/core`
   * @requires `@deck.gl/layers`
   * @requires `@deck.gl/mapbox`
   * @requires `apache-arrow`
   *
   * Install with:
   * `pnpm add @deck.gl/core @deck.gl/mapbox @deck.gl/layers apache-arrow`
   */
  import { onBeforeUnmount, watch, shallowRef, markRaw } from 'vue';
  import type { PickingInfo } from '@deck.gl/core';
  import { injectStrict, MapKey, requirePeer } from '../../../utils';
  import { useDeckOverlay } from '../_shared/use-deck-overlay';
  import { useMapReady } from '../_shared/use-map-ready';
  import {
    extractPolygons,
    extractMultiPolygons,
    polygonsToRingArrays,
    filterDefined,
  } from '../_shared/arrow';
  import type { Ring } from '../_shared/arrow';
  import type { ArrowTableLike } from '../_shared/types';

  const SOLID_POLYGON_PEER_INSTALL =
    'pnpm add @deck.gl/core @deck.gl/mapbox @deck.gl/layers apache-arrow';

  type Props = {
    id: string;
    data: ArrowTableLike | null | undefined;
    getPolygon?: unknown;
    getFillColor?: unknown;
    getLineColor?: unknown;
    getElevation?: unknown;
    extruded?: boolean;
    wireframe?: boolean;
    filled?: boolean;
    elevationScale?: number;
    opacity?: number;
    visible?: boolean;
    pickable?: boolean;
    autoHighlight?: boolean;
    metrics?: boolean;
    beforeId?: string;
  };

  const props = withDefaults(defineProps<Props>(), {
    visible: true,
    pickable: false,
    autoHighlight: false,
    extruded: false,
    wireframe: false,
    filled: true,
    metrics: false,
  });

  const emit = defineEmits<{
    click: [info: PickingInfo];
    hover: [info: PickingInfo];
  }>();

  const map = injectStrict(MapKey);
  const { addLayer, removeLayer, updateLayer } = useDeckOverlay(map);

  const layerClass = shallowRef<
    typeof import('@deck.gl/layers').SolidPolygonLayer | null
  >(null);

  const EXCLUDE = new Set(['id', 'data', 'getPolygon']);

  const createLayer = () => {
    if (!layerClass.value || !props.data) return null;
    const multi = extractMultiPolygons(props.data);
    const single = multi ? null : extractPolygons(props.data);
    const geom = multi ?? single;
    if (!geom) {
      console.error(
        '[VLayerDeckglGeoArrowSolidPolygon] no GeoArrow polygon / multipolygon column found in data',
      );
      return null;
    }
    const rings = polygonsToRingArrays(geom);
    try {
      const layer = new layerClass.value({
        ...filterDefined(props as unknown as Record<string, unknown>, EXCLUDE),
        id: props.id,
        data: rings,
        getPolygon: (ring: Ring) => ring,
        onClick: (info: PickingInfo) => emit('click', info),
        onHover: (info: PickingInfo) => emit('hover', info),
      });
      return markRaw(layer);
    } catch (err) {
      console.error(
        '[VLayerDeckglGeoArrowSolidPolygon] failed to construct layer:',
        err,
      );
      return null;
    }
  };

  const initializeLayer = async () => {
    const mod = await requirePeer(
      '@deck.gl/layers',
      () => import('@deck.gl/layers'),
      SOLID_POLYGON_PEER_INSTALL,
    );
    layerClass.value = markRaw(mod.SolidPolygonLayer);
  };

  useMapReady(map, initializeLayer);

  watch(layerClass, (cls) => {
    if (!cls || !props.data) return;
    const layer = createLayer();
    if (layer) addLayer(layer);
  });

  watch(
    () => props.data,
    () => {
      if (!layerClass.value || !props.data) return;
      const layer = createLayer();
      if (layer) updateLayer(props.id, layer);
    },
  );

  watch(
    [
      () => props.getFillColor,
      () => props.getLineColor,
      () => props.getElevation,
      () => props.extruded,
      () => props.wireframe,
      () => props.filled,
      () => props.elevationScale,
      () => props.opacity,
      () => props.visible,
      () => props.pickable,
    ],
    () => {
      if (!layerClass.value || !props.data) return;
      const layer = createLayer();
      if (layer) updateLayer(props.id, layer);
    },
  );

  onBeforeUnmount(() => {
    removeLayer(props.id);
  });
</script>

<template>
  <slot></slot>
</template>
