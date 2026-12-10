import {
  inject,
  provide,
  ref,
  shallowRef,
  onUnmounted,
  watch,
  type InjectionKey,
  type Ref,
  type ShallowRef,
} from 'vue';
import type { MapboxOverlay } from '@deck.gl/mapbox';
// Aliased: the bare `Map` name would shadow the global Map constructor used by
// layerRegistry (the lib's build tooling does not typecheck, so this only
// surfaces in the editor / vue-tsc).
import type { Map as MapLibreMap, MapMouseEvent } from 'maplibre-gl';
import { isProjectionExpression, waitForStyleReady } from '../../../utils';

type MapboxOverlayModule = Pick<
  typeof import('@deck.gl/mapbox'),
  'MapboxOverlay'
>;

/**
 * Loads `@deck.gl/mapbox`. Registered by the deck.gl layer wrappers (the
 * `/deck.gl` subpath), never imported here: `VMap` is in the core entry, and a
 * server bundler (Nitro) follows every `import()` it can see and fails when the
 * optional peer is not installed (issue #187).
 */
let overlayModuleLoader: (() => Promise<MapboxOverlayModule>) | null = null;

/** True after the "no loader" warning, so it is logged once. */
let warnedNoLoader = false;

/**
 * Registers the loader the overlay uses to import `@deck.gl/mapbox`.
 *
 * @param loader - Returns the `@deck.gl/mapbox` module.
 */
export function registerDeckOverlayLoader(
  loader: () => Promise<MapboxOverlayModule>,
): void {
  overlayModuleLoader = loader;
}

/**
 * Releases a canvas' WebGL context now instead of at garbage collection.
 * iOS Safari kills the tab when too many contexts are alive, and Chrome
 * evicts the oldest live map once 16 exist.
 */
function releaseWebGLContext(canvas: HTMLCanvasElement | null): void {
  if (!canvas) return;
  // getContext() returns the context the canvas already has; it does not
  // create a new one when the type matches (deck.gl uses webgl2).
  const gl = canvas.getContext('webgl2');
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
}

/**
 * Tells deck.gl to re-derive its view from the map's projection.
 *
 * `MapboxOverlay` rebuilds its views from `map.getProjection()` in its own
 * `styledata` handler, so a `setProjection()` that fires `styledata` already
 * lands. A projection this library sets through `VMap` is restored with the
 * camera afterwards, and the frame after it otherwise waits on the next map
 * render, which a still map never issues. The handler is private (no public
 * equivalent in `@deck.gl/mapbox` 9.4.2) — the same documented cast this file
 * already uses for `_updateViewState`. When a future release renames it, the
 * fallback repaint recomputes the view on the next frame. `_getViews()` reads
 * the projection per render and caches nothing, so a repaint is enough.
 */
function resyncOverlayProjection(
  overlay: MapboxOverlay | null,
  mapInstance: MapLibreMap | null,
): void {
  const instance = overlay as unknown as {
    _handleStyleChange?: () => void;
  } | null;
  if (instance && typeof instance._handleStyleChange === 'function') {
    try {
      instance._handleStyleChange();
      return;
    } catch (error) {
      console.error('[deck.gl] Error re-syncing the projection:', error);
    }
  }
  if (typeof mapInstance?.triggerRepaint === 'function') {
    mapInstance.triggerRepaint();
  }
}

export const DeckOverlayKey: InjectionKey<ShallowRef<MapboxOverlay | null>> =
  Symbol('DeckOverlay');

export const DeckLayersKey: InjectionKey<{
  addLayer: (layer: unknown) => void;
  removeLayer: (layerId: string) => void;
  updateLayer: (layerId: string, layer: unknown) => void;
  getLayers: () => unknown[];
}> = Symbol('DeckLayers');

/**
 * Draw-order slots of the surrounding `VMap`. A layer component reserves the
 * slot of its layer when it renders, before its chunk has loaded.
 */
export const DeckLayerOrderKey: InjectionKey<{
  reserve: (layerId: string) => void;
  release: (layerId: string) => void;
}> = Symbol('DeckLayerOrder');

export interface UseDeckOverlayOptions {
  interleaved?: boolean;
  /**
   * Enable MapLibre globe projection. Implies `interleaved: true` (required for
   * deck.gl layers to share depth with the globe) and auto-injects
   * `parameters.cullMode = 'none'` on every layer so billboard-style layers
   * (Scatterplot / Trips / Icon / Text) don't clip off the sphere on pitch.
   */
  globe?: boolean;
  /**
   * Whether the overlay may put the map on the globe projection itself. It only
   * does so when `globe` is on and the map is on neither globe nor an expression
   * (a projection expression cannot be read by `@deck.gl/mapbox`, so it is left
   * alone).
   *
   * Set this to `false` when something else owns the projection — `VMap` does
   * that for `mercatorAboveZoom`, which switches to mercator above the
   * threshold. Without it the overlay would force globe back on every time it
   * (re-)initialises, and the app would fight it.
   *
   * @default true
   */
  manageProjection?: boolean;
  /**
   * Pixel ratio for the deck canvas. Non-interleaved overlays redraw the deck
   * canvas synchronously on every map render, so a 2x device canvas costs 4x
   * the fill rate and stalls camera moves on 3D scenes (measured multi-second
   * frame stalls at 2x on a terrain page). Set to 1 to halve the resolution
   * (slightly softer deck content on retina) for a large frame-time win.
   */
  useDevicePixels?: number | boolean;
}

export interface UseDeckOverlayReturn {
  overlay: ShallowRef<MapboxOverlay | null>;
  layers: ShallowRef<unknown[]>;
  isInitialized: Ref<boolean>;
  initOverlay: () => Promise<void>;
  /**
   * Re-derives the deck view from the map's current projection. Call it after
   * the map's projection changed outside the overlay (deck keys its view —
   * `MapView` or `GlobeView` — off `map.getProjection()`), so the next frame
   * draws with the new one instead of the stale view.
   */
  resyncProjection: () => void;
  addLayer: (layer: unknown) => void;
  removeLayer: (layerId: string) => void;
  updateLayer: (layerId: string, layer: unknown) => void;
  getLayers: () => unknown[];
}

/**
 * Provides the deck.gl overlay context to a map's children, or returns the
 * context a parent already provided. `VMap` calls this; the layer wrappers call
 * `useDeckOverlay()`, which also registers the `@deck.gl/mapbox` loader.
 */
export function provideDeckOverlay(
  map: Ref<MapLibreMap | null>,
  options: UseDeckOverlayOptions = {},
): UseDeckOverlayReturn {
  const {
    interleaved = false,
    globe = false,
    manageProjection = true,
    useDevicePixels = true,
  } = options;
  const useInterleaved = interleaved || globe;

  /**
   * Whether layers get the globe draw parameters below. When the overlay owns
   * the projection, the map is on the globe for its whole life. When the
   * projection is managed elsewhere (`mercatorAboveZoom`), the map is also on
   * mercator part of the time, and there the parameters would switch off the
   * depth test: a 3D layer would draw through buildings and terrain. So they
   * follow the projection the map is on, and `resyncProjection()` re-applies
   * them after each switch.
   */
  const wantsGlobeParams = (): boolean =>
    globe &&
    (manageProjection || map.value?.getProjection?.()?.type === 'globe');

  const applyGlobeParams = (layer: unknown): unknown => {
    if (!wantsGlobeParams()) return layer;
    const l = layer as {
      clone?: (props: Record<string, unknown>) => unknown;
      props?: { billboard?: boolean; parameters?: Record<string, unknown> };
    };
    if (typeof l.clone !== 'function') return layer;
    // Interleaved globe layers share MapLibre's depth buffer with the globe
    // sphere; deck shapes sit at the sphere-surface depth and z-fight it as the
    // camera moves, producing a motion-coupled diagonal hatch (deck.gl open bug
    // visgl/deck.gl#10206). The maintainer-confirmed workaround is
    // depthCompare:'always' (luma.gl v9 WebGPU-style key — NOT the legacy WebGL
    // depthTest/depthWrite, which deck.gl 9 silently ignores) so fragments
    // always pass the depth test instead of fighting the sphere. cullMode:'none'
    // keeps both faces so billboard path ribbons (TripsLayer) aren't culled
    // away on the globe.
    return l.clone({
      parameters: {
        depthCompare: 'always',
        cullMode: 'none',
        ...(l.props?.parameters ?? {}),
      },
    });
  };

  const existingOverlay = inject(DeckOverlayKey, null);
  const existingLayersRegistry = inject(DeckLayersKey, null);

  if (existingOverlay && existingLayersRegistry) {
    return {
      overlay: existingOverlay,
      isInitialized: ref(true),
      layers: ref([]),
      initOverlay: () => Promise.resolve(),
      resyncProjection: () =>
        resyncOverlayProjection(existingOverlay.value, map.value),
      ...existingLayersRegistry,
    };
  }

  const overlay = shallowRef<MapboxOverlay | null>(null);
  // shallowRef, NOT ref: the array holds raw deck.gl layer instances. A deep
  // `ref` wraps the array in a Vue reactive proxy, and every element read
  // through that proxy is itself wrapped in `reactive()`. deck.gl then drove
  // the proxied layer instances, and Vue's proxy returned a *wrapped* value
  // for props that are non-writable + non-configurable (deck.gl freezes its
  // props objects) — V8 rejects that with
  // "'get' on proxy: property 'scenegraph' is a read-only and non-configurable
  // data property on the proxy target but the proxy did not return its actual
  // value". deck.gl layer instances must never be passed through Vue's deep
  // reactivity.
  const layers = shallowRef<unknown[]>([]);
  const isInitialized = ref(false);
  let initPromise: Promise<void> | null = null;
  let clickHandler: ((e: MapMouseEvent) => void) | null = null;
  // Set when the owning component unmounts. The overlay init waits for the
  // style, so the promise can still be in flight when the map is torn down —
  // the guard stops it from constructing an overlay on a dead map.
  let disposed = false;

  /**
   * Workaround for deck.gl MapboxOverlay click events not reaching layer onClick
   * callbacks. The built-in path (_onPointerDown → _onEvent → getLastPickedObject)
   * fails to dispatch clicks. We register our own MapLibre click handler that uses
   * overlay.pickObject() for a fresh GPU pick and dispatches to the layer's onClick.
   */
  function registerClickHandler(mapInstance: MapLibreMap): void {
    clickHandler = (e: MapMouseEvent) => {
      if (!overlay.value) return;
      const info = overlay.value.pickObject({
        x: e.point.x,
        y: e.point.y,
        radius: 5,
      });
      if (!info?.layer) return;

      const layerProps = info.layer.props as Record<string, unknown>;
      const onClick = layerProps.onClick as
        | ((i: unknown, ev: unknown) => boolean | void)
        | undefined;
      if (onClick) {
        onClick(info, e);
      }
    };
    mapInstance.on('click', clickHandler);
  }

  function removeClickHandler(mapInstance: MapLibreMap | null): void {
    if (clickHandler && mapInstance) {
      mapInstance.off('click', clickHandler);
    }
    clickHandler = null;
  }

  // Queues syncLayers() calls made before overlay.value is set so they can be
  // flushed after initOverlay() resolves and overlay.value is assigned.
  const pendingSyncCalls: (() => void)[] = [];

  const initOverlay = (): Promise<void> => {
    const mapInstance = map.value;
    if (!mapInstance) return Promise.resolve();
    if (overlay.value) return Promise.resolve();
    if (initPromise) return initPromise;

    // MapLibre throws "Style is not done loading." for every style mutation
    // issued before the style has been parsed — `map.setProjection()` (globe)
    // included. Deck.gl layer wrappers mount as soon as VMap renders its slot,
    // which happens right after `new Map()` and long before the style request
    // resolves, so the init has to WAIT for the style instead of assuming it
    // is ready. Waiting here (rather than only on the `watch(map)` path)
    // closes the race for the lazy `addLayer()` path, which is the one that
    // actually runs first.
    initPromise = waitForStyleReady(mapInstance)
      .then((styleReady) => {
        if (!styleReady) {
          // The style never became ready within the timeout — skip the overlay
          // instead of letting MapLibre throw. Reset initPromise so a later
          // addLayer() can retry.
          initPromise = null;
          return null;
        }
        if (disposed) return null;
        if (!overlayModuleLoader) {
          // `useDeckOverlay()` and `useDeckLayers()` of the `/deck.gl` subpath
          // register the loader. A layer with no loader cannot draw, so say
          // so once. Reset so a later addLayer() can retry.
          if (!warnedNoLoader) {
            warnedNoLoader = true;
            console.warn(
              "[deck.gl] A deck.gl layer was added, but nothing loads '@deck.gl/mapbox', so the layer is not drawn. Add the layer with a layer component or with useDeckLayers() from '@geoql/v-maplibre/deck.gl'.",
            );
          }
          initPromise = null;
          return null;
        }
        return overlayModuleLoader();
      })
      .then((mod) => {
        if (!mod) return;
        const { MapboxOverlay } = mod;
        if (overlay.value) return;
        if (disposed) return;
        // The map instance was replaced while we were waiting for the style
        // (VMap remount) — this pending promise belongs to the dead map. Drop
        // it so the `watch(map)` path can start a fresh init for the new map.
        if (map.value !== mapInstance) {
          initPromise = null;
          return;
        }

        // If every layer was removed while the style was loading (or while the
        // @deck.gl/mapbox import was in flight), there is nothing left to
        // render — skip overlay construction so a transient layer does not
        // leave a peer-backed overlay behind (issue #124). Reset initPromise so
        // a later addLayer() can re-init instead of being stranded on this
        // resolved no-op promise.
        if (layerRegistry.size === 0) {
          initPromise = null;
          return;
        }

        // Only claim the projection when nothing else does. An expression is
        // the app's own projection (globe → mercator by zoom and similar), and
        // `setProjection()` would replace it with a single type, so it is never
        // overridden. `manageProjection: false` is the explicit opt-out for an
        // app that switches the projection itself.
        const projection = mapInstance.getProjection();
        if (
          globe &&
          manageProjection &&
          !isProjectionExpression(projection) &&
          projection?.type !== 'globe'
        ) {
          const center = mapInstance.getCenter();
          const zoom = mapInstance.getZoom();
          const pitch = mapInstance.getPitch();
          const bearing = mapInstance.getBearing();
          mapInstance.setProjection({ type: 'globe' });
          mapInstance.setCenter(center);
          mapInstance.setZoom(zoom);
          mapInstance.setPitch(pitch);
          mapInstance.setBearing(bearing);
        }

        overlay.value = new MapboxOverlay({
          interleaved: useInterleaved,
          layers: [],
          useDevicePixels,
          onError: (err: unknown) =>
            console.error('[useDeckOverlay] deck onError:', err),
        } as ConstructorParameters<typeof MapboxOverlay>[0]);

        mapInstance.addControl(overlay.value);
        registerClickHandler(mapInstance);

        // MapboxOverlay syncs the deck canvas synchronously on EVERY map
        // render (map.on('render') -> _updateViewState -> deck.redraw()).
        // During camera moves that is 60 full-canvas redraws per second on
        // top of the terrain render - the dominant cost of 3D pages. Replacing
        // the listener with an every-other-render throttle keeps camera
        // tracking smooth (one frame of lag is imperceptible) while halving
        // the deck fill rate, so the canvas can stay at full device-pixel
        // resolution (crisp labels) for the same pixel budget. Interleaved
        // overlays draw inside MapLibre's own pass and must stay untouched.
        let renderThrottle: (() => void) | null = null;
        if (!useInterleaved) {
          // Cast through unknown: intersecting the overlay type with the
          // private `_updateViewState` member collapses the intersection to
          // `never` (private members from multiple constituents), which made
          // the property read a type error.
          const originalSync = (
            overlay.value as unknown as {
              _updateViewState?: () => void;
            }
          )._updateViewState;
          if (typeof originalSync === 'function') {
            mapInstance.off('render', originalSync);
            let sync = false;
            renderThrottle = () => {
              sync = !sync;
              if (sync) originalSync();
            };
            mapInstance.on('render', renderThrottle);
            throttledRenderListener = renderThrottle;
          }
        }
        isInitialized.value = true;

        // Flush any layers that registered before the overlay existed. Child
        // layer components mount before the parent VMap assigns map.value, so
        // their addLayer() calls land in the registry while overlay is null.
        // Without this flush they are silently dropped on first load and only
        // appear after a re-navigation warms the timing.
        syncLayers();
        mapInstance.triggerRepaint();

        // Flush any syncLayers() calls that raced ahead of initOverlay()
        // resolving (they called syncLayers() before overlay.value was set).
        while (pendingSyncCalls.length > 0) {
          pendingSyncCalls.shift()!();
        }
      })
      .catch((error) => {
        console.error('[deck.gl] Error initializing overlay:', error);
        initPromise = null;
      });

    return initPromise;
  };

  const getLayerId = (layer: unknown): string => {
    return (layer as { id: string }).id;
  };

  // Imperative id-keyed registry. A reactive array rebuilt via spread reads
  // races when N child layers mount in the same tick (all read the pre-write
  // value and clobber each other, leaving only the last layer). A Map mutated
  // in place is insertion-ordered and race-free, so every layer survives.
  const layerRegistry = new Map<string, unknown>();
  // The layers as the components gave them, before the globe parameters, so
  // `resyncProjection()` can derive them again for the other projection.
  const rawLayers = new Map<string, unknown>();

  // Draw order. A layer gets the next slot the first time its id is seen: when
  // its component renders (`reserve`), or when it is added. Layer components
  // load their chunks in any order, so the order of `addLayer()` calls is not
  // the order of the template.
  const layerSlots = new Map<string, number>();
  let nextSlot = 0;

  const reserveSlot = (layerId: string): void => {
    if (!layerSlots.has(layerId)) layerSlots.set(layerId, nextSlot++);
  };

  const releaseSlot = (layerId: string): void => {
    // A registered layer keeps its slot until removeLayer().
    if (!layerRegistry.has(layerId)) layerSlots.delete(layerId);
  };

  const orderedLayers = (): unknown[] =>
    [...layerRegistry.entries()]
      .sort(([a], [b]) => (layerSlots.get(a) ?? 0) - (layerSlots.get(b) ?? 0))
      .map(([, layer]) => layer);

  const syncLayers = () => {
    layers.value = orderedLayers();
    if (overlay.value) {
      overlay.value.setProps({ layers: layers.value as never });
      // Only non-interleaved overlays need a forced composite. With
      // interleaved:false deck.gl renders to a SEPARATE canvas; setProps()
      // schedules a deck redraw but does NOT tell MapLibre to composite it, so a
      // fully-static overlay (no animation, no camera move) stays blank without
      // this triggerRepaint(). Interleaved overlays (globe) already draw inside
      // MapLibre's own render pass — forcing an extra repaint on every per-frame
      // updateLayer() races the compositor and produces flicker/smear on
      // animated layers, so it must be skipped there.
      // Guarded with typeof: test-env mock maps don't implement triggerRepaint.
      if (!useInterleaved && typeof map.value?.triggerRepaint === 'function') {
        map.value.triggerRepaint();
      }
    }
  };

  const addLayer = (rawLayer: unknown): void => {
    const layer = applyGlobeParams(rawLayer);
    reserveSlot(getLayerId(layer));
    rawLayers.set(getLayerId(layer), rawLayer);
    layerRegistry.set(getLayerId(layer), layer);

    if (overlay.value) {
      syncLayers();
    } else {
      // Queue the call so initOverlay() can flush it after overlay.value is set.
      // Previously this did initOverlay().then(syncLayers), but that called
      // syncLayers() BEFORE overlay.value was assigned (race: the .then() fires
      // immediately if the promise is already resolved, AND the syncLayers() call
      // inside initOverlay's .then() also races ahead before overlay.value is set).
      // The queue ensures every syncLayers() call made before overlay exists
      // is replayed exactly once, after overlay.value is guaranteed to be set.
      pendingSyncCalls.push(syncLayers);
      initOverlay();
    }
  };

  // Animated scenes update several layers in the same reactive flush (a
  // currentTime tick touches every animated wrapper at once). Each update
  // used to push its own overlay.setProps + triggerRepaint, which for an
  // N-layer animated scene meant N full layer-array diffs per frame (measured
  // 244 setProps/s on a 6-unit scene — the source of jank during camera
  // moves). Coalescing to one syncLayers per flush keeps the overlay at a
  // single diff per frame; addLayer/removeLayer stay synchronous because they
  // are mount/unmount-time and rare.
  let syncScheduled = false;
  const scheduleSync = (): void => {
    if (syncScheduled) return;
    syncScheduled = true;
    Promise.resolve().then(() => {
      syncScheduled = false;
      syncLayers();
    });
  };

  const removeLayer = (layerId: string): void => {
    rawLayers.delete(layerId);
    layerRegistry.delete(layerId);
    layerSlots.delete(layerId);
    syncLayers();
  };

  const updateLayer = (layerId: string, rawLayer: unknown): void => {
    if (layerRegistry.has(layerId)) {
      rawLayers.set(layerId, rawLayer);
      layerRegistry.set(layerId, applyGlobeParams(rawLayer));
      scheduleSync();
    } else {
      addLayer(rawLayer);
    }
  };

  const getLayers = (): unknown[] => {
    return orderedLayers();
  };

  watch(
    map,
    (mapInstance) => {
      if (!mapInstance || overlay.value) return;
      // Only initialize the overlay when at least one deck.gl layer is
      // registered. addLayer() always populates layerRegistry before it queues
      // anything, so an empty registry means there is genuinely nothing to
      // render (this also covers the add-then-remove-before-map-ready case,
      // where a stale pendingSyncCalls entry would otherwise force a needless
      // init). Core-only consumers (VMap with no deck layers) never register a
      // layer, so they must NOT reach initOverlay() — it dynamically imports the
      // optional '@deck.gl/mapbox' peer, which is absent for core-only installs
      // and logs a caught console.error on every map load (issue #124). The lazy
      // addLayer() path still calls initOverlay() on the first real layer, so
      // deck consumers are unaffected; this watch only flushes layers that
      // registered before the map was ready.
      if (layerRegistry.size === 0) return;
      // initOverlay() waits for the style itself (MapLibre throws "Style is
      // not done loading." for any style mutation issued too early), so both
      // entry points share one readiness mechanism instead of duplicating the
      // style.load bookkeeping here.
      initOverlay();
    },
    { immediate: true },
  );

  provide(DeckOverlayKey, overlay);
  provide(DeckLayersKey, {
    addLayer,
    removeLayer,
    updateLayer,
    getLayers,
  });
  provide(DeckLayerOrderKey, { reserve: reserveSlot, release: releaseSlot });

  // Hoisted so the throttled render listener can be removed on unmount.
  let throttledRenderListener: (() => void) | null = null;

  onUnmounted(() => {
    disposed = true;
    removeClickHandler(map.value);
    if (map.value && throttledRenderListener) {
      map.value.off('render', throttledRenderListener);
      throttledRenderListener = null;
    }
    if (overlay.value && map.value) {
      // A non-interleaved overlay draws on its own canvas. deck.gl creates
      // that device with `_reuseDevices: true`, which makes luma.gl's
      // destroy() a no-op, so finalize() only detaches the canvas and its
      // WebGL context stays alive until GC (still true on deck.gl master).
      // Read the canvas first (finalize() clears it) and release the context
      // explicitly. An interleaved overlay returns the map's own canvas,
      // which Map#remove() releases, so it is left alone here.
      let ownCanvas: HTMLCanvasElement | null = null;
      try {
        const deckCanvas = overlay.value.getCanvas();
        if (deckCanvas && deckCanvas !== map.value.getCanvas()) {
          ownCanvas = deckCanvas;
        }
        map.value.removeControl(overlay.value);
        overlay.value.finalize();
      } catch (error) {
        console.error('[deck.gl] Error cleaning up overlay:', error);
      }
      releaseWebGLContext(ownCanvas);
    }
    overlay.value = null;
    layers.value = [];
    isInitialized.value = false;
    initPromise = null;
  });

  return {
    overlay,
    layers,
    isInitialized,
    initOverlay,
    resyncProjection: () => {
      if (!manageProjection) {
        // The globe parameters follow the projection: derive every layer again.
        for (const [layerId, rawLayer] of rawLayers) {
          layerRegistry.set(layerId, applyGlobeParams(rawLayer));
        }
        syncLayers();
      }
      resyncOverlayProjection(overlay.value, map.value);
    },
    addLayer,
    removeLayer,
    updateLayer,
    getLayers,
  };
}

/**
 * Returns the deck.gl layer registry that `VMap` provides. The `/deck.gl`
 * subpath wraps this as `useDeckLayers()` and registers the loader there.
 */
export function injectDeckLayers() {
  const registry = inject(DeckLayersKey, null);
  const overlay = inject(DeckOverlayKey, null);

  if (!registry) {
    throw new Error(
      '[deck.gl] useDeckLayers must be used within a component that has initialized useDeckOverlay',
    );
  }

  return {
    ...registry,
    overlay,
  };
}
