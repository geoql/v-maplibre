export type { ControlPosition } from 'maplibre-gl';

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
