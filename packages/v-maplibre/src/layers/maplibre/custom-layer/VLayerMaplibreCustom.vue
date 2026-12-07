<script setup lang="ts">
  /**
   * Adds a MapLibre custom layer (`type: 'custom'`, your own WebGL) to the
   * map. The component waits for the style, adds the layer again after
   * `map.setStyle()`, and removes it on unmount.
   */
  import type { CustomLayerInterface, Map } from 'maplibre-gl';
  import { onBeforeUnmount, watch } from 'vue';
  import { injectStrict, isStyleReady, MapKey } from '../../../utils';

  const props = withDefaults(
    defineProps<{
      /**
       * The custom layer. MapLibre calls its `onAdd`, `render` and `onRemove`,
       * so the object is given to the map as it is, not as a copy. `null`
       * adds nothing: use it while the layer does not exist yet.
       */
      layer: CustomLayerInterface | null;
      /** Id of the layer to draw this layer under. Default: on top. */
      before?: string;
    }>(),
    { before: '' },
  );

  const map = injectStrict(MapKey);

  // `true` while the layer is on the map but its `before` layer is not yet.
  let orderPending = false;

  const removeFromMap = (mapInstance: Map, layerId: string): void => {
    // MapLibre throws for any style call after `map.remove()`.
    try {
      if (mapInstance.getLayer(layerId)) mapInstance.removeLayer(layerId);
    } catch (error) {
      console.error(
        `[VLayerMaplibreCustom] Error removing layer "${layerId}":`,
        error,
      );
    }
  };

  /**
   * The one entry point, safe to call from any event: adds the layer when it
   * is not on the map, and puts it under `before` when that layer exists.
   */
  const sync = (): void => {
    const mapInstance = map.value;
    // The style must be parsed before a layer can be added.
    const layer = props.layer;
    if (!layer || !mapInstance || !isStyleReady(mapInstance)) return;
    const layerId = layer.id;
    try {
      if (!mapInstance.getLayer(layerId)) {
        // MapLibre rejects a `before` id that it cannot find.
        const target =
          props.before && mapInstance.getLayer(props.before)
            ? props.before
            : undefined;
        mapInstance.addLayer(layer, target);
        orderPending = props.before !== '' && target === undefined;
      } else if (orderPending && mapInstance.getLayer(props.before)) {
        mapInstance.moveLayer(layerId, props.before);
        orderPending = false;
      }
    } catch (error) {
      console.error(
        `[VLayerMaplibreCustom] Error adding layer "${layerId}":`,
        error,
      );
    }
  };

  const removeCurrent = (layer: CustomLayerInterface | null): void => {
    const mapInstance = map.value;
    if (layer && mapInstance) removeFromMap(mapInstance, layer.id);
  };

  watch(
    () => props.layer,
    (_next, previous) => {
      removeCurrent(previous);
      orderPending = false;
      sync();
    },
  );

  // A changed `before` prop moves the layer to its new place.
  watch(
    () => props.before,
    (before) => {
      const mapInstance = map.value;
      const layerId = props.layer?.id;
      if (!layerId || !mapInstance || !isStyleReady(mapInstance)) return;
      if (!mapInstance.getLayer(layerId)) return;
      if (before === '') {
        mapInstance.moveLayer(layerId);
        orderPending = false;
      } else if (mapInstance.getLayer(before)) {
        mapInstance.moveLayer(layerId, before);
        orderPending = false;
      } else {
        orderPending = true;
      }
    },
  );

  // `style.load` fires when the style is parsed, also after `setStyle()`,
  // which drops the layer. `idle` covers a style that was ready before this
  // component was bound, and a `before` layer that is added later.
  watch(
    map,
    (mapInstance, _previous, onCleanup) => {
      if (!mapInstance) return;
      mapInstance.on('style.load', sync);
      mapInstance.on('idle', sync);
      onCleanup(() => {
        mapInstance.off('style.load', sync);
        mapInstance.off('idle', sync);
      });
      sync();
    },
    { immediate: true },
  );

  onBeforeUnmount(() => removeCurrent(props.layer));
</script>

<template>
  <slot></slot>
</template>
