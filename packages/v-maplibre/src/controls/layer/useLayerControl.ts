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
import { MapKey } from '../../utils';
import { DeckLayersKey } from '../../layers/deckgl/_shared/deckOverlayContext';
import { createLayerApplier } from './applyLayerState';
import type {
  LayerConfig,
  LayerControl,
  LayerControlDeckRegistry,
  LayerControlGroupState,
  LayerControlLayerState,
  UseLayerControlOptions,
} from './types';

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
  const injectedMap = inject(MapKey, null) as Ref<Map | null> | null;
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
  const groupConfigs = computed(() => toValue(options.groups) ?? []);

  const layerValues = ref<
    Record<string, { visible: boolean; opacity: number }>
  >({});
  const groupValues = ref<
    Record<string, { visible: boolean; collapsed: boolean }>
  >({});

  // A changed config (re)sets the state from its values, as before.
  watch(
    configs,
    (list) => {
      const next: Record<string, { visible: boolean; opacity: number }> = {};
      for (const layer of list) {
        next[layer.id] = {
          visible: layer.visible ?? true,
          opacity: layer.opacity ?? layer.adapter?.getOpacity?.() ?? 1,
        };
      }
      layerValues.value = next;
    },
    { immediate: true, deep: true },
  );
  watch(
    groupConfigs,
    (list) => {
      const next: Record<string, { visible: boolean; collapsed: boolean }> = {};
      for (const group of list) {
        next[group.id] = {
          visible: group.visible ?? true,
          collapsed: group.collapsed ?? false,
        };
      }
      groupValues.value = next;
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
    if (!map.value) return result;
    for (const layer of layers.value) {
      result[layer.id] = {
        visible: applier.applyVisibility(layer.config, layer.effectiveVisible),
        opacity: applier.applyOpacity(layer.config, layer.opacity),
      };
    }
    return result;
  };

  const connect: LayerControl['connect'] = (mapRef, deckLayers) => {
    if (mapRef && !connectedMap.value) connectedMap.value = { ref: mapRef };
    if (deckLayers && !connectedDeck.value) connectedDeck.value = deckLayers;
  };

  // A map that arrives later (from `@loaded`) gets the current state.
  watch(map, (next, previous) => {
    if (next && !previous) apply();
  });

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
