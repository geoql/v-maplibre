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

  const cloneDeck = (id: string, props: object): boolean => {
    const deck = getDeck();
    if (!deck) {
      console.warn(`[${scope}] deck.gl overlay not available for layer: ${id}`);
      return false;
    }
    const layer = findDeckLayer(id);
    if (!layer) {
      console.warn(`[${scope}] deck.gl layer not found: ${id}`);
      return false;
    }
    if (typeof layer.clone === 'function') {
      deck.updateLayer(id, layer.clone(props));
    }
    return true;
  };

  const applyVisibility = (config: LayerConfig, visible: boolean): boolean => {
    if (config.adapter?.setVisible) {
      config.adapter.setVisible(visible);
      return true;
    }
    const type = detectType(config.id, config.type);
    if (type === 'maplibre' || type === 'custom') {
      const map = getMap();
      if (!map) return false;
      if (!map.getLayer(config.id)) {
        console.warn(`[${scope}] MapLibre layer not found: ${config.id}`);
        return false;
      }
      map.setLayoutProperty(
        config.id,
        'visibility',
        visible ? 'visible' : 'none',
      );
      return true;
    }
    if (type === 'deckgl') return cloneDeck(config.id, { visible });
    console.warn(`[${scope}] Layer not found: ${config.id}`);
    return false;
  };

  const applyOpacity = (config: LayerConfig, opacity: number): boolean => {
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
      map.setPaintProperty(config.id, property, opacity);
      return true;
    }
    if (type === 'deckgl') return cloneDeck(config.id, { opacity });
    console.warn(`[${scope}] Layer not found: ${config.id}`);
    return false;
  };

  return { detectType, applyVisibility, applyOpacity };
}
