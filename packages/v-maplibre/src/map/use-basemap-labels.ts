import { onBeforeUnmount, watch } from 'vue';
import type { Ref } from 'vue';
import type {
  Map as MapLibreMap,
  LayerSpecification,
  SymbolLayerSpecification,
} from 'maplibre-gl';
import { isStyleReady } from '../utils/style-ready';

/** What a style may give as the `visibility` of a symbol layer. */
type Visibility = NonNullable<SymbolLayerSpecification['layout']>['visibility'];

const isSymbolLayer = (
  layer: LayerSpecification,
): layer is SymbolLayerSpecification => layer.type === 'symbol';

/**
 * Shows or hides the labels of the basemap: every `symbol` layer that the
 * style itself brings. A symbol layer that a component adds later is not a
 * basemap label and stays as it is.
 *
 * The basemap layers are the ones in the style when MapLibre fires
 * `style.load`, which is the moment the style is parsed, after the first load
 * and after each `setStyle()`. `VMap` binds this before any child component,
 * so its listener runs before a child adds a layer.
 *
 * The gate is "the style is parsed" (`isStyleReady`), not "the tiles are
 * loaded": `map.isStyleLoaded()` and `map.areTilesLoaded()` are false most of
 * the time the user pans or zooms, and a gate on them would drop the change.
 *
 * While the labels are visible and were never hidden, the style is not
 * touched at all.
 *
 * @param map - The map of `VMap`; null until it is created.
 * @param visible - Whether the labels of the basemap show.
 */
export function useBasemapLabels(
  map: Readonly<Ref<MapLibreMap | null>>,
  visible: () => boolean,
): void {
  /** Each symbol layer of the style, with the visibility the style gave it. */
  let labels = new Map<string, Visibility>();
  let boundMap: MapLibreMap | null = null;
  let hidden = false;

  const apply = (instance: MapLibreMap): void => {
    const show = visible();
    if (show && !hidden) return;
    for (const [id, fromStyle] of labels) {
      if (!instance.getLayer(id)) continue;
      instance.setLayoutProperty(
        id,
        'visibility',
        show ? (fromStyle ?? 'visible') : 'none',
      );
    }
    hidden = !show;
  };

  const onStyleLoad = (): void => {
    if (!boundMap) return;
    labels = new Map(
      boundMap
        .getStyle()
        .layers.filter(isSymbolLayer)
        .map((layer) => [layer.id, layer.layout?.visibility]),
    );
    // A new style comes with its own visibility for each layer.
    hidden = false;
    apply(boundMap);
  };

  const unbind = (): void => {
    boundMap?.off('style.load', onStyleLoad);
    boundMap = null;
  };

  watch(
    map,
    (instance) => {
      unbind();
      if (!instance) return;
      boundMap = instance;
      instance.on('style.load', onStyleLoad);
      if (isStyleReady(instance)) onStyleLoad();
    },
    { immediate: true },
  );

  watch(visible, () => {
    if (boundMap && isStyleReady(boundMap)) apply(boundMap);
  });

  onBeforeUnmount(unbind);
}
