import type { ComputedRef, MaybeRefOrGetter, Ref } from 'vue';
import type { ControlPosition, Map } from 'maplibre-gl';

export type { ControlPosition };
export type { ControlPlacement } from '../_shared/types';

/**
 * - `maplibre`: a style layer (fill, line, circle, symbol, raster, …)
 * - `deckgl`: a layer in the shared deck.gl overlay
 * - `custom`: a MapLibre custom layer (`type: 'custom'`, your own WebGL)
 */
export type LayerType = 'maplibre' | 'deckgl' | 'custom';

/**
 * Lets a layer the control cannot drive itself (for example a MapLibre
 * custom layer) take part in the layer controls. Each function is optional;
 * a given function replaces the built-in behaviour for that action.
 */
export interface LayerControlAdapter {
  /** Show or hide the layer. */
  setVisible?: (visible: boolean) => void;
  /** Set the layer opacity, 0-1. */
  setOpacity?: (opacity: number) => void;
  /** Current opacity, 0-1. Seeds the slider when no opacity is given. */
  getOpacity?: () => number;
}

export interface LayerControlOptions {
  /** Layer ID to control */
  layerId: string;
  /** Layer type - auto-detected if not provided */
  layerType?: LayerType;
  /** Initial visibility state */
  visible?: boolean;
  /** Initial opacity (0-1) */
  opacity?: number;
  /** Control title text (default: 'Layer Control') */
  title?: string;
  /** Custom CSS class */
  className?: string;
  /** Drives visibility / opacity of layers the control cannot reach itself */
  adapter?: LayerControlAdapter;
}

/** One layer row of `VControlLayerGroup` / `useLayerControl`. */
export interface LayerConfig {
  id: string;
  title: string;
  visible?: boolean;
  /** 0-1. When unset: `adapter.getOpacity()`, else 1. */
  opacity?: number;
  type?: LayerType;
  /** Drives layers the control cannot reach itself (custom layers). */
  adapter?: LayerControlAdapter;
  /** Id of the `LayerGroupConfig` this layer belongs to. */
  group?: string;
}

/** A named, collapsible group of layers with its own visibility switch. */
export interface LayerGroupConfig {
  id: string;
  title: string;
  /** Default `true`. A layer draws only when its group and itself are visible. */
  visible?: boolean;
  /** Default `false`. */
  collapsed?: boolean;
}

/** Live state of one layer. */
export interface LayerControlLayerState {
  id: string;
  config: LayerConfig;
  /** The layer's own switch. */
  visible: boolean;
  opacity: number;
  /** `visible` and (when grouped) the group's switch: what the map shows. */
  effectiveVisible: boolean;
}

/** Live state of one group. */
export interface LayerControlGroupState {
  id: string;
  config: LayerGroupConfig;
  visible: boolean;
  collapsed: boolean;
  layers: LayerControlLayerState[];
}

/** Where the deck.gl layers live (provided by `VMap`). */
export interface LayerControlDeckRegistry {
  getLayers: () => unknown[];
  updateLayer: (layerId: string, layer: unknown) => void;
}

export interface UseLayerControlOptions {
  layers: MaybeRefOrGetter<LayerConfig[]>;
  groups?: MaybeRefOrGetter<LayerGroupConfig[]>;
  /**
   * The map. Defaults to the parent `VMap` when called inside it. Outside a
   * `VMap` (for example next to it, in a panel), pass the map you get from
   * `@loaded`.
   */
  map?: Ref<Map | null>;
  /** deck.gl layers. Defaults to the parent `VMap`'s overlay. */
  deckLayers?: LayerControlDeckRegistry | null;
}

/** Shared layer state: one source for layer lists, legends and your own UI. */
export interface LayerControl {
  layers: ComputedRef<LayerControlLayerState[]>;
  groups: ComputedRef<LayerControlGroupState[]>;
  /** Layers with no group, or a group id that is not in `groups`. */
  ungrouped: ComputedRef<LayerControlLayerState[]>;
  map: ComputedRef<Map | null>;
  getState: (layerId: string) => LayerControlLayerState | undefined;
  /** `true` when the map shows the layer (own switch and group switch). */
  isVisible: (layerId: string) => boolean;
  setVisible: (layerId: string, visible: boolean) => void;
  toggle: (layerId: string) => void;
  setOpacity: (layerId: string, opacity: number) => void;
  /** Hide every other layer and show this one (and its group). */
  showOnly: (layerId: string) => void;
  setGroupVisible: (groupId: string, visible: boolean) => void;
  toggleGroup: (groupId: string) => void;
  setGroupCollapsed: (groupId: string, collapsed: boolean) => void;
  toggleGroupCollapsed: (groupId: string) => void;
  /**
   * Write the current state of every layer to the map. Runs by itself when
   * the map becomes available. A MapLibre layer that is added later gets its
   * state by itself; call this after you add a deck.gl layer later.
   * Returns, per layer id, whether visibility / opacity reached the layer.
   */
  apply: () => Record<string, { visible: boolean; opacity: boolean }>;
  /** Give the control a map / deck.gl overlay (components inside `VMap` do this). */
  connect: (
    map: Ref<Map | null> | null,
    deckLayers: LayerControlDeckRegistry | null,
  ) => void;
}
