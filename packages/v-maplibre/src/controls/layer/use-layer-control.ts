import {
  computed,
  inject,
  provide,
  ref,
  shallowRef,
  toValue,
  watch,
  type InjectionKey,
  type Ref,
} from 'vue';
import type { Map } from 'maplibre-gl';
import { MapKey, isStyleReady } from '../../utils';
import { DeckLayersKey } from '../../layers/deckgl/_shared/deck-overlay-context';
import { createLayerApplier } from './apply-layer-state';
import type {
  LayerConfig,
  LayerControl,
  LayerControlDeckRegistry,
  LayerControlGroupState,
  LayerControlLayerState,
  LayerGroupConfig,
  UseLayerControlOptions,
} from './types';

type LayerValue = { visible: boolean; opacity: number };
type GroupValue = { visible: boolean; collapsed: boolean };

const NO_GROUPS: LayerGroupConfig[] = [];

/** The opacity a layer starts with: its config, else its adapter, else 1. */
const startOpacity = (layer: LayerConfig): number =>
  layer.opacity ?? layer.adapter?.getOpacity?.() ?? 1;

/**
 * Inject key for a shared `LayerControl`. `provideLayerControl()` sets it;
 * `VControlLayerGroup` and `VControlLegend` read it when no `control` prop is
 * given.
 */
export const LayerControlKey: InjectionKey<LayerControl> =
  Symbol('LayerControl');

/**
 * Layer visibility / opacity state with named groups, shared by layer lists,
 * legends and your own UI. A layer draws only when its own switch and its
 * group's switch are on.
 */
export function useLayerControl(options: UseLayerControlOptions): LayerControl {
  const injectedMap = inject(MapKey, null);
  const injectedDeck = inject(DeckLayersKey, null);

  // Wrapped so the inner ref is not unwrapped by shallowRef.
  const connectedMap = shallowRef<{ ref: Ref<Map | null> } | null>(null);
  const connectedDeck = shallowRef<LayerControlDeckRegistry | null>(null);

  const map = computed<Map | null>(
    () =>
      options.map?.value ??
      connectedMap.value?.ref.value ??
      injectedMap?.value ??
      null,
  );
  const deck = () =>
    options.deckLayers ?? connectedDeck.value ?? injectedDeck ?? null;

  const applier = createLayerApplier(
    'VControlLayerGroup',
    () => map.value,
    deck,
  );

  const configs = computed(() => toValue(options.layers));
  const groupConfigs = computed(() => toValue(options.groups) ?? NO_GROUPS);

  const layerValues = ref<Record<string, LayerValue>>({});
  const groupValues = ref<Record<string, GroupValue>>({});

  // The config values each state came from. When the config changes, a layer
  // takes a value only if that value changed in the config. So a change to
  // one row (or a removed row) does not reset what the user set on the others.
  let seenLayers: Record<string, Pick<LayerConfig, 'visible' | 'opacity'>> = {};
  let seenGroups: Record<
    string,
    Pick<LayerGroupConfig, 'visible' | 'collapsed'>
  > = {};

  watch(
    configs,
    (list, previousList) => {
      const next: Record<string, LayerValue> = {};
      const nextSeen: typeof seenLayers = {};
      const changed: string[] = [];
      for (const layer of list) {
        const current = layerValues.value[layer.id];
        const seen = seenLayers[layer.id];
        const value: LayerValue =
          current && seen
            ? {
                visible:
                  layer.visible === seen.visible
                    ? current.visible
                    : (layer.visible ?? true),
                opacity:
                  layer.opacity === seen.opacity
                    ? current.opacity
                    : startOpacity(layer),
              }
            : { visible: layer.visible ?? true, opacity: startOpacity(layer) };
        if (
          current &&
          (current.visible !== value.visible ||
            current.opacity !== value.opacity)
        ) {
          changed.push(layer.id);
        }
        next[layer.id] = value;
        nextSeen[layer.id] = { visible: layer.visible, opacity: layer.opacity };
      }
      layerValues.value = next;
      seenLayers = nextSeen;
      // The first run only reads the config; the map is written on mount.
      if (previousList === undefined) return;
      for (const id of changed) writeLayer(id);
      reconcile();
    },
    { immediate: true, deep: true },
  );
  watch(
    groupConfigs,
    (list, previousList) => {
      const next: Record<string, GroupValue> = {};
      const nextSeen: typeof seenGroups = {};
      const changed: string[] = [];
      for (const group of list) {
        const current = groupValues.value[group.id];
        const seen = seenGroups[group.id];
        const value: GroupValue =
          current && seen
            ? {
                visible:
                  group.visible === seen.visible
                    ? current.visible
                    : (group.visible ?? true),
                collapsed:
                  group.collapsed === seen.collapsed
                    ? current.collapsed
                    : (group.collapsed ?? false),
              }
            : {
                visible: group.visible ?? true,
                collapsed: group.collapsed ?? false,
              };
        if (current && current.visible !== value.visible) {
          changed.push(group.id);
        }
        next[group.id] = value;
        nextSeen[group.id] = {
          visible: group.visible,
          collapsed: group.collapsed,
        };
      }
      groupValues.value = next;
      seenGroups = nextSeen;
      if (previousList === undefined) return;
      for (const layer of layers.value) {
        if (layer.config.group && changed.includes(layer.config.group)) {
          writeVisibility(layer.id);
        }
      }
    },
    { immediate: true, deep: true },
  );

  const groupVisible = (groupId: string | undefined) =>
    groupId === undefined || (groupValues.value[groupId]?.visible ?? true);

  const toState = (config: LayerConfig): LayerControlLayerState => {
    const value = layerValues.value[config.id] ?? { visible: true, opacity: 1 };
    return {
      id: config.id,
      config,
      visible: value.visible,
      opacity: value.opacity,
      effectiveVisible: value.visible && groupVisible(config.group),
    };
  };

  const layers = computed(() => configs.value.map(toState));
  const knownGroups = computed(
    () => new Set(groupConfigs.value.map((g) => g.id)),
  );
  const groups = computed<LayerControlGroupState[]>(() =>
    groupConfigs.value.map((config) => ({
      id: config.id,
      config,
      visible: groupValues.value[config.id]?.visible ?? true,
      collapsed: groupValues.value[config.id]?.collapsed ?? false,
      layers: layers.value.filter((l) => l.config.group === config.id),
    })),
  );
  const ungrouped = computed(() =>
    layers.value.filter(
      (l) => !l.config.group || !knownGroups.value.has(l.config.group),
    ),
  );

  const getState = (id: string) => layers.value.find((l) => l.id === id);
  const isVisible = (id: string) => getState(id)?.effectiveVisible ?? false;

  const writeVisibility = (id: string) => {
    const state = getState(id);
    if (!map.value) return false;
    return state
      ? applier.applyVisibility(state.config, state.effectiveVisible)
      : false;
  };

  /** Writes the visibility and the opacity of one layer. */
  function writeLayer(id: string): void {
    const state = getState(id);
    if (!state || !map.value) return;
    applier.applyVisibility(state.config, state.effectiveVisible);
    applier.applyOpacity(state.config, state.opacity);
  }

  // The MapLibre layer object that has each layer's state. A layer that is
  // added later, or added again after `map.setStyle()`, is a new object.
  const reached = new globalThis.Map<string, unknown>();

  /**
   * Gives the state to each layer that is new on the map. A layer that has
   * the state already is not written again, so another writer (for example
   * the layer's own `layout` prop) is not overruled.
   */
  function reconcile(): void {
    const instance = map.value;
    if (!instance || !isStyleReady(instance)) return;
    for (const layer of layers.value) {
      const styleLayer = instance.getLayer(layer.id);
      if (!styleLayer) {
        reached.delete(layer.id);
        continue;
      }
      if (reached.get(layer.id) === styleLayer) continue;
      reached.set(layer.id, styleLayer);
      const options = { quiet: true, onlyIfDifferent: true };
      applier.applyVisibility(layer.config, layer.effectiveVisible, options);
      applier.applyOpacity(layer.config, layer.opacity, options);
    }
  }

  const setVisible = (id: string, visible: boolean) => {
    const value = layerValues.value[id];
    if (!value) return;
    value.visible = visible;
    writeVisibility(id);
  };

  const setOpacity = (id: string, opacity: number) => {
    const value = layerValues.value[id];
    const state = getState(id);
    if (!value || !state) return;
    value.opacity = opacity;
    if (map.value) applier.applyOpacity(state.config, opacity);
  };

  const setGroupVisible = (groupId: string, visible: boolean) => {
    const value = groupValues.value[groupId];
    if (!value) return;
    value.visible = visible;
    for (const layer of layers.value) {
      if (layer.config.group === groupId) writeVisibility(layer.id);
    }
  };

  const setGroupCollapsed = (groupId: string, collapsed: boolean) => {
    const value = groupValues.value[groupId];
    if (value) value.collapsed = collapsed;
  };

  const showOnly = (id: string) => {
    const target = getState(id);
    if (!target) return;
    for (const layer of layers.value) {
      const value = layerValues.value[layer.id];
      if (value) value.visible = layer.id === id;
    }
    const group = target.config.group;
    if (group && groupValues.value[group])
      groupValues.value[group].visible = true;
    for (const layer of layers.value) writeVisibility(layer.id);
  };

  const apply = () => {
    const result: Record<string, { visible: boolean; opacity: boolean }> = {};
    // No map yet: nothing to write. The watch below applies when it arrives.
    const instance = map.value;
    if (!instance) return result;
    // A layer that is not on the map yet is normal here (no warning): it gets
    // the state when it is added.
    const options = { quiet: true };
    for (const layer of layers.value) {
      result[layer.id] = {
        visible: applier.applyVisibility(
          layer.config,
          layer.effectiveVisible,
          options,
        ),
        opacity: applier.applyOpacity(layer.config, layer.opacity, options),
      };
      const styleLayer = instance.getLayer(layer.id);
      if (styleLayer) reached.set(layer.id, styleLayer);
    }
    return result;
  };

  const connect: LayerControl['connect'] = (mapRef, deckLayers) => {
    if (mapRef && !connectedMap.value) connectedMap.value = { ref: mapRef };
    if (deckLayers && !connectedDeck.value) connectedDeck.value = deckLayers;
  };

  watch(
    map,
    (next, previous, onCleanup) => {
      if (!next) return;
      // A map that arrives later (from `@loaded`) gets the current state.
      if (previous === null) apply();
      // Layers are added after the control has the map (layer components wait
      // for the style), and again after `setStyle()`. MapLibre fires
      // `styledata` for each of these.
      next.on('styledata', reconcile);
      onCleanup(() => next.off('styledata', reconcile));
    },
    { immediate: true },
  );

  return {
    layers,
    groups,
    ungrouped,
    map,
    getState,
    isVisible,
    setVisible,
    toggle: (id) => {
      const state = getState(id);
      if (state) setVisible(id, !state.visible);
    },
    setOpacity,
    showOnly,
    setGroupVisible,
    toggleGroup: (id) =>
      setGroupVisible(id, !(groupValues.value[id]?.visible ?? true)),
    setGroupCollapsed,
    toggleGroupCollapsed: (id) =>
      setGroupCollapsed(id, !(groupValues.value[id]?.collapsed ?? false)),
    apply,
    connect,
  };
}

/**
 * Share a `LayerControl` with the components below: `VControlLayerGroup`
 * (without `layers`) and `VControlLegend` read it from here.
 */
export function provideLayerControl(control: LayerControl): LayerControl {
  provide(LayerControlKey, control);
  return control;
}
