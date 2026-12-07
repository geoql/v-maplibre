import type { Map } from 'maplibre-gl';
import type { PaintPropertyName } from '../../utils';
import { createCustomOpacityWarning, isCustomLayer } from './custom-layer';
import type { LayerConfig, LayerControlDeckRegistry, LayerType } from './types';

type DeckLayerLike = { id: string; clone?: (props: object) => unknown };

const OPACITY_PROPERTY: Record<string, PaintPropertyName> = {
  fill: 'fill-opacity',
  line: 'line-opacity',
  circle: 'circle-opacity',
  symbol: 'icon-opacity',
  raster: 'raster-opacity',
};

export interface ApplyOptions {
  /**
   * No warning when the layer is not found. For the passes the control runs
   * by itself: a layer that is not on the map yet is normal there.
   */
  quiet?: boolean;
  /** Write only when the layer does not have the value already. */
  onlyIfDifferent?: boolean;
}

/**
 * Writes visibility and opacity to MapLibre style layers, MapLibre custom
 * layers (through the adapter) and deck.gl layers. Each function returns
 * `true` when the value reached the layer (or its adapter).
 */
export function createLayerApplier(
  scope: string,
  getMap: () => Map | null,
  getDeck: () => LayerControlDeckRegistry | null,
) {
  const warnCustomOpacity = createCustomOpacityWarning(scope);

  // One warning per layer: a click on each row must not repeat it.
  const warned = new Set<string>();
  const warnNotFound = (id: string, message: string, options: ApplyOptions) => {
    if (options.quiet || warned.has(id)) return;
    warned.add(id);
    console.warn(`[${scope}] ${message}: ${id}`);
  };

  const findDeckLayer = (id: string): DeckLayerLike | undefined =>
    (getDeck()?.getLayers() as DeckLayerLike[] | undefined)?.find(
      (l) => l.id === id,
    );

  const detectType = (id: string, configType?: LayerType): LayerType | null => {
    if (configType) return configType;
    const map = getMap();
    if (map?.getLayer(id))
      return isCustomLayer(map, id) ? 'custom' : 'maplibre';
    if (findDeckLayer(id)) return 'deckgl';
    return null;
  };

  const cloneDeck = (
    id: string,
    props: object,
    options: ApplyOptions,
  ): boolean => {
    const deck = getDeck();
    if (!deck) {
      warnNotFound(id, 'deck.gl overlay not available for layer', options);
      return false;
    }
    const layer = findDeckLayer(id);
    if (!layer) {
      warnNotFound(id, 'deck.gl layer not found', options);
      return false;
    }
    if (typeof layer.clone === 'function') {
      deck.updateLayer(id, layer.clone(props));
    }
    return true;
  };

  const applyVisibility = (
    config: LayerConfig,
    visible: boolean,
    options: ApplyOptions = {},
  ): boolean => {
    if (config.adapter?.setVisible) {
      config.adapter.setVisible(visible);
      return true;
    }
    const type = detectType(config.id, config.type);
    if (type === 'maplibre' || type === 'custom') {
      const map = getMap();
      if (!map) return false;
      if (!map.getLayer(config.id)) {
        warnNotFound(config.id, 'MapLibre layer not found', options);
        return false;
      }
      const value = visible ? 'visible' : 'none';
      if (options.onlyIfDifferent) {
        const current = map.getLayoutProperty(config.id, 'visibility');
        if ((current ?? 'visible') === value) return true;
      }
      map.setLayoutProperty(config.id, 'visibility', value);
      return true;
    }
    if (type === 'deckgl') return cloneDeck(config.id, { visible }, options);
    warnNotFound(config.id, 'Layer not found', options);
    return false;
  };

  const applyOpacity = (
    config: LayerConfig,
    opacity: number,
    options: ApplyOptions = {},
  ): boolean => {
    if (config.adapter?.setOpacity) {
      config.adapter.setOpacity(opacity);
      return true;
    }
    const type = detectType(config.id, config.type);
    if (type === 'custom') {
      warnCustomOpacity(config.id);
      return true;
    }
    if (type === 'maplibre') {
      const map = getMap();
      const layer = map?.getLayer(config.id);
      const property = layer ? OPACITY_PROPERTY[layer.type] : undefined;
      if (!map || !property) return false;
      if (
        options.onlyIfDifferent &&
        (map.getPaintProperty(config.id, property) ?? 1) === opacity
      ) {
        return true;
      }
      map.setPaintProperty(config.id, property, opacity);
      return true;
    }
    if (type === 'deckgl') return cloneDeck(config.id, { opacity }, options);
    warnNotFound(config.id, 'Layer not found', options);
    return false;
  };

  return { detectType, applyVisibility, applyOpacity };
}
