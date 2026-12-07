import type { FeatureCollection, Point, Polygon } from 'geojson';
import type { CustomLayerInterface } from 'maplibre-gl';

/** Props of `examples/layer-panel/DataLayers.vue`. */
export interface LayerPanelDataLayersProps {
  outline: FeatureCollection<Polygon>;
  cities: FeatureCollection<Point>;
  /** The WebGL field, a MapLibre custom layer. */
  customLayer: CustomLayerInterface;
}

/** An entry of the row menu in `examples/layer-panel/LayerActions.vue`. */
export type LayerPanelAction = 'zoom' | 'only' | 'remove';

/** Props of `examples/layer-panel/LayerActions.vue`. */
export interface LayerPanelActionsProps {
  layerId: string;
  title: string;
}

/** Events of `examples/layer-panel/LayerActions.vue`. */
export interface LayerPanelActionsEmits {
  zoom: [layerId: string];
  only: [];
  remove: [layerId: string];
}
