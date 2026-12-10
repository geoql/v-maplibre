<script setup lang="ts">
  import { Map, addProtocol } from 'maplibre-gl';
  import { Protocol } from 'pmtiles';
  import { onMounted, onUnmounted, provide, ref, shallowRef, watch } from 'vue';
  import type {
    DragRotateOptions,
    MapOptions,
    MapEventType,
  } from 'maplibre-gl';
  import type { Ref } from 'vue';
  import { mapEvents } from '../constants/events';
  import { MapKey, PMTileProtocolKey } from '../utils/symbols';
  import { installMaplibreWorkerUrl } from '../utils/maplibre-worker-url';
  import {
    isProjectionExpression,
    projectionForZoom,
    waitForStyleReady,
    type ZoomProjectionType,
  } from '../utils';
  import { provideDeckOverlay } from '../layers/deckgl/_shared/deck-overlay-context';
  import { useBasemapLabels } from './use-basemap-labels';

  const props = withDefaults(
    defineProps<{
      options?: MapOptions;
      supportPmtiles?: boolean;
      /**
       * Projection of the map. `globe` also puts the deck.gl overlay in
       * interleaved globe mode. Read once, like `options`; use
       * `mercatorAboveZoom` to switch between the two by zoom.
       */
      projection?: 'globe' | 'mercator';
      /**
       * Zoom above which the map is mercator instead of globe: the map becomes
       * mercator at this zoom and returns to globe 0.4 zoom lower (the band that
       * `PROJECTION_HYSTERESIS_ZOOM` documents), so a gesture on the threshold
       * does not flip it back and forth. Globe is never forced on above the
       * threshold, and the camera (center, zoom, pitch, bearing) is kept across
       * each switch. Setting this takes the projection over from
       * `options.projection` and implies globe below the band. Read once, like
       * `options`.
       */
      mercatorAboveZoom?: number;
      deckUseDevicePixels?: number | boolean;
      /**
       * Reactive values for the style's `global-state` expressions. Applied
       * as the initial state (overriding the style's `state` defaults) and
       * kept in sync afterwards: a changed key calls
       * `map.setGlobalStateProperty`, a removed key resets to the style
       * default. Takes precedence over `options.globalState`.
       */
      globalState?: Record<string, unknown>;
      /**
       * Reactive drag-to-rotate behaviour: `false` disables it, `true` uses
       * the defaults, and an object picks the pivot, for example
       * `{ around: 'pointer' }` or `{ around: 'center', movement: 'linear' }`.
       * Takes precedence over `options.dragRotate`.
       */
      dragRotate?: boolean | DragRotateOptions;
      /**
       * Whether the labels of the basemap show. `false` hides every `symbol`
       * layer that the style itself brings (place names, road names, icons)
       * and `true` shows them again as the style has them. A symbol layer
       * that a component adds is not a basemap label and is not changed.
       * Reactive, and applied again after `map.setStyle()`. A raster
       * basemap has its labels in the tile images: the prop cannot hide
       * them and does nothing there.
       */
      basemapLabels?: boolean;
    }>(),
    {
      options: () => ({ container: 'map' }) as MapOptions,
      supportPmtiles: false,
      projection: 'mercator',
      mercatorAboveZoom: undefined,
      deckUseDevicePixels: true,
      globalState: undefined,
      dragRotate: undefined,
      basemapLabels: true,
    },
  );
  const emit = defineEmits(['loaded', ...mapEvents]);

  if (props.supportPmtiles) {
    const protocol = new Protocol({ metadata: true });
    addProtocol('pmtiles', protocol.tile);
    provide(PMTileProtocolKey, protocol);
  }

  const map: Ref<Map | null> = shallowRef(null); // Initialize as null
  // The element this component renders. It is the map container when
  // `options.container` is not set.
  const containerEl = ref<HTMLElement | null>(null);
  const loaded: Ref<boolean> = ref(false);
  const events: Ref<Array<keyof MapEventType>> = ref(mapEvents);

  // Provide the map reference immediately
  provide(MapKey, map);

  // Globe mode is on when the app asks for it, and also while
  // `mercatorAboveZoom` keeps the camera below its band.
  const mercatorAboveZoom = props.mercatorAboveZoom;
  const globeProjection =
    props.projection === 'globe' || mercatorAboveZoom !== undefined;

  // Initialize deck.gl overlay at VMap level so all children can access it
  // This provides DeckOverlayKey and DeckLayersKey to all descendants
  const deck = provideDeckOverlay(map, {
    globe: globeProjection,
    useDevicePixels: props.deckUseDevicePixels,
    // The zoom band owns the projection below this line, so the overlay must
    // not force globe back on when it (re-)initialises above the threshold.
    manageProjection: mercatorAboveZoom === undefined,
  });

  // Bound here, before any child component, so its `style.load` listener
  // sees the layers of the style and none that a child adds.
  useBasemapLabels(map, () => props.basemapLabels);

  /**
   * Puts the map on `type` and leaves the camera where it was.
   *
   * MapLibre 6.21 keeps the camera across `setProjection()`, and a running
   * `flyTo()` or `easeTo()` goes on. A camera setter would stop that animation
   * (each one runs `jumpTo()`), so the camera is only put back when the map is
   * still and the projection did move it.
   */
  const applyProjection = (instance: Map, type: ZoomProjectionType): void => {
    const center = instance.getCenter();
    const zoom = instance.getZoom();
    const pitch = instance.getPitch();
    const bearing = instance.getBearing();
    instance.setProjection({ type });
    if (!instance.isMoving()) {
      const moved = instance.getCenter();
      if (moved.lng !== center.lng || moved.lat !== center.lat) {
        instance.setCenter(center);
      }
      if (instance.getZoom() !== zoom) instance.setZoom(zoom);
      if (instance.getPitch() !== pitch) instance.setPitch(pitch);
      if (instance.getBearing() !== bearing) instance.setBearing(bearing);
    }
    // deck.gl keys its view (MapView / GlobeView) and the globe draw
    // parameters off the map's projection, and a still map issues no render to
    // re-read it: ask the overlay to do it now.
    deck.resyncProjection();
  };

  if (mercatorAboveZoom !== undefined) {
    watch(
      map,
      (instance, _previous, onCleanup) => {
        if (!instance) return;
        // Below the band the map is globe, so a fresh map starts there.
        let current: ZoomProjectionType = 'globe';

        const sync = (): void => {
          const next = projectionForZoom(
            instance.getZoom(),
            mercatorAboveZoom,
            current,
          );
          if (next === current) return;
          current = next;
          applyProjection(instance, next);
        };

        onCleanup(() => instance.off('zoom', sync));

        waitForStyleReady(instance).then((styleReady) => {
          // The map was replaced or unmounted while the style loaded.
          if (!styleReady || map.value !== instance) return;
          // The first evaluation is not a crossing: the camera is simply where
          // it is, so the band does not apply. Above the threshold that means
          // mercator, and globe is never forced on.
          current =
            instance.getZoom() >= mercatorAboveZoom ? 'mercator' : 'globe';
          const styleProjection = instance.getProjection();
          if (
            isProjectionExpression(styleProjection) ||
            styleProjection?.type !== current
          ) {
            applyProjection(instance, current);
          } else {
            // The style is already on the right projection. Layers added
            // before the style loaded still need the parameters for it.
            deck.resyncProjection();
          }
          instance.on('zoom', sync);
        });
      },
      { immediate: true },
    );
  }

  // `projection="globe"` is the projection of the map. Without a deck.gl
  // layer nothing else sets it, so VMap does, once the style is parsed. A
  // projection expression of the style is the app's own choice and stays.
  if (mercatorAboveZoom === undefined && props.projection === 'globe') {
    watch(
      map,
      (instance) => {
        if (!instance) return;
        waitForStyleReady(instance).then((styleReady) => {
          if (!styleReady || map.value !== instance) return;
          const styleProjection = instance.getProjection();
          if (
            isProjectionExpression(styleProjection) ||
            styleProjection?.type === 'globe'
          ) {
            return;
          }
          applyProjection(instance, 'globe');
        });
      },
      { immediate: true },
    );
  }

  // MapLibre v6 removed `map.transform` (internal at `map._camera.transform`
  // until 6.18, gone in 6.19), but @deck.gl/mapbox (incl. 9.4 alpha) still
  // reads `map.transform.height/elevation/_nearZ/_farZ` for terrain and
  // interleaved overlays. Without this getter the deck overlay throws there.
  const restoreTransformCompat = (instance: Map): void => {
    const compat = instance as Map & {
      transform?: unknown;
      _camera?: { transform?: unknown };
    };
    if (compat.transform !== undefined) return;
    // maplibre-gl 6.19 keeps the camera in a state store and has no
    // transform object at all. Build the fields deck.gl reads (height,
    // elevation; _nearZ / _farZ stay undefined, so deck uses its own planes
    // or the render call's nearZ / farZ) from the public API.
    const fromPublicApi = {
      get width(): number {
        return instance.getContainer().clientWidth;
      },
      get height(): number {
        return instance.getContainer().clientHeight;
      },
      get elevation(): number {
        return instance.getCenterElevation();
      },
    };
    Object.defineProperty(instance, 'transform', {
      get: () => compat._camera?.transform ?? fromPublicApi,
      configurable: true,
    });
  };

  onMounted(() => {
    installMaplibreWorkerUrl();
    const container = props.options.container ?? containerEl.value;
    if (!container) return;
    const options: MapOptions = { ...props.options, container };
    if (props.globalState !== undefined) {
      options.globalState = snapshotGlobalState();
    }
    if (props.dragRotate !== undefined) {
      options.dragRotate = props.dragRotate;
    }
    const instance = new Map(options);
    restoreTransformCompat(instance);
    map.value = instance;
    loaded.value = true;
    listenMapEvents();
  });

  // Map#remove() releases the WebGL context (WEBGL_lose_context), the tile
  // cache and the worker pool. Without it every unmounted VMap (route change,
  // v-if, a list of map cards) kept its GPU context alive: iOS Safari kills
  // the tab after a few, and Chrome evicts the oldest live map once 16
  // contexts exist. Registered after provideDeckOverlay() above, so the deck.gl
  // overlay is finalized first; children (layers, controls, markers) have
  // already unmounted by the time this runs.
  onUnmounted(() => {
    const instance = map.value;
    if (!instance) return;
    map.value = null;
    loaded.value = false;
    instance.remove();
  });

  // Global-state values are style-spec JSON, so a JSON snapshot gives a
  // detached copy: nested edits (an array item, an object field) show up as
  // a changed key instead of comparing equal by reference.
  const snapshotGlobalState = (): Record<string, unknown> | undefined =>
    props.globalState === undefined
      ? undefined
      : (JSON.parse(JSON.stringify(props.globalState)) as Record<
          string,
          unknown
        >);

  watch(snapshotGlobalState, (next, prev) => {
    const instance = map.value;
    if (!instance) return;
    const before = prev ?? {};
    const after = next ?? {};
    for (const key of Object.keys(after)) {
      if (JSON.stringify(after[key]) !== JSON.stringify(before[key])) {
        instance.setGlobalStateProperty(key, after[key]);
      }
    }
    // `null` resets a property to the default in the style's `state`.
    for (const key of Object.keys(before)) {
      if (!(key in after)) instance.setGlobalStateProperty(key, null);
    }
  });

  watch(
    () => props.dragRotate,
    (next) => {
      const instance = map.value;
      if (!instance || next === undefined) return;
      if (next === false) {
        instance.dragRotate.disable();
      } else {
        instance.dragRotate.enable(next);
      }
    },
    { deep: true },
  );

  const listenMapEvents = () => {
    if (!map.value) return;

    events.value.forEach((e) => {
      map.value?.on(e, (evt) => {
        switch (e) {
          case 'load':
            emit('loaded', map.value);
            break;
          default:
            emit(e, evt);
            break;
        }
      });
    });
  };
</script>

<template>
  <div
    ref="containerEl"
    :id="typeof options?.container === 'string' ? options.container : undefined"
    class="v-map-container"
  >
    <slot v-if="loaded">
      <slot></slot>
    </slot>
  </div>
</template>

<style scoped>
  canvas {
    outline: none;
  }

  .v-map-container {
    width: 100%;
    height: 100%;
  }
</style>
