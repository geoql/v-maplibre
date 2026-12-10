import type { Ref } from 'vue';
import type { Map as MapLibreMap } from 'maplibre-gl';
import { requirePeer } from '../../../utils';
import {
  injectDeckLayers,
  provideDeckOverlay,
  registerDeckOverlayLoader,
  type UseDeckOverlayOptions,
  type UseDeckOverlayReturn,
} from './deck-overlay-context';

export { DeckLayersKey, DeckOverlayKey } from './deck-overlay-context';

const loadMapboxOverlay = () =>
  requirePeer(
    '@deck.gl/mapbox',
    () => import('@deck.gl/mapbox'),
    'pnpm add @deck.gl/core @deck.gl/mapbox',
  );

/**
 * Returns the deck.gl overlay context of the surrounding `VMap`, or provides
 * one when there is none. Registers the `@deck.gl/mapbox` loader the overlay
 * needs; it lives here, in the `/deck.gl` subpath, so the core entry never
 * references the optional peer (issue #187).
 *
 * @param map - The MapLibre map.
 * @param options - Overlay options, used only when this call provides.
 */
export function useDeckOverlay(
  map: Ref<MapLibreMap | null>,
  options: UseDeckOverlayOptions = {},
): UseDeckOverlayReturn {
  registerDeckOverlayLoader(loadMapboxOverlay);
  return provideDeckOverlay(map, options);
}

/**
 * Returns the deck.gl layer registry of the surrounding `VMap`, to add layers
 * that you construct yourself. Registers the `@deck.gl/mapbox` loader, so the
 * overlay is created for these layers when the map has no `VLayerDeckgl*`
 * component.
 */
export function useDeckLayers(): ReturnType<typeof injectDeckLayers> {
  registerDeckOverlayLoader(loadMapboxOverlay);
  return injectDeckLayers();
}
