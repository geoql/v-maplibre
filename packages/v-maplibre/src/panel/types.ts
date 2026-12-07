import type {
  ComputedRef,
  MaybeRefOrGetter,
  Ref,
  WritableComputedRef,
} from 'vue';

/**
 * What the panel shows now.
 * - `open`: the side panel (wide screens) or the expanded bottom sheet.
 * - `peek`: phones only, a one-row bar at the bottom of the map.
 * - `closed`: only an open button.
 */
export type MapPanelState = 'open' | 'peek' | 'closed';

/** Which edge of the map the side panel sits on (wide screens). */
export type MapPanelSide = 'left' | 'right';

export interface UseMapPanelOptions {
  /** Open on wide screens at start. Phones always start closed (or peek). Default `true`. */
  defaultOpen?: MaybeRefOrGetter<boolean>;
  /** On phones, show a one-row bar instead of a button when closed. Default `false`. */
  peek?: MaybeRefOrGetter<boolean>;
  /** Width in px from which the side panel is used. Below it, the bottom sheet. Default `768`. */
  breakpoint?: MaybeRefOrGetter<number>;
  /** Controlled state. `undefined` lets the composable keep its own state. */
  open?: Ref<boolean | undefined>;
}

export interface MapPanelHandleListeners {
  onPointerdown: (event: PointerEvent) => void;
  onPointerup: (event: PointerEvent) => void;
  onPointercancel: () => void;
  onClick: () => void;
}

export interface UseMapPanelReturn {
  /**
   * `true` below the breakpoint (bottom sheet layout). With server-side
   * rendering it is `false` on the server and until the component mounts.
   */
  isMobile: Readonly<Ref<boolean>>;
  /** `true` when the panel or the expanded sheet shows. */
  isOpen: WritableComputedRef<boolean>;
  state: ComputedRef<MapPanelState>;
  /** `true` when the user asked the system for reduced motion. */
  prefersReducedMotion: Readonly<Ref<boolean>>;
  open: () => void;
  close: () => void;
  toggle: () => void;
  /**
   * Listeners for a drag handle button (`v-bind` them): drag up ≥ 40 px opens, drag down
   * ≥ 40 px closes, a click toggles.
   */
  handleListeners: MapPanelHandleListeners;
}
