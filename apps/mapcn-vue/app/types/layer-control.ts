import type { Map as MaplibreMap, MapOptions } from 'maplibre-gl';
import type { FeatureCollection } from 'geojson';

export type LayerControlTab = 'maplibre' | 'deckgl' | 'group';

export interface LayerControlScatterDatum {
  coordinates: number[];
  size: number;
}

export interface LayerControlGroupConfigItem {
  id: string;
  title: string;
  visible: boolean;
  opacity: number;
}

/** Props of `examples/layer-control/TabSwitcher.vue`. */
export interface LayerControlTabSwitcherProps {
  tabs: LayerControlTab[];
  tabLabels: Record<LayerControlTab, string>;
  activeTab: LayerControlTab;
}

/** Events of `examples/layer-control/TabSwitcher.vue`. */
export interface LayerControlTabSwitcherEmits {
  select: [tab: LayerControlTab];
}

/** Shared props of the three map views. */
export interface LayerControlMapViewProps {
  mapOptions: MapOptions;
  mapKey: string;
}

/** Events of the three map views. */
export interface LayerControlMapViewEmits {
  loaded: [map: MaplibreMap];
}

/** Props of `examples/layer-control/MaplibreView.vue`. */
export interface LayerControlMaplibreViewProps extends LayerControlMapViewProps {
  statesGeoJson: FeatureCollection;
}

/** Props of `examples/layer-control/DeckglView.vue`. */
export interface LayerControlDeckglViewProps extends LayerControlMapViewProps {
  scatterData: LayerControlScatterDatum[];
  getPosition: (d: LayerControlScatterDatum) => [number, number];
  getRadius: (d: LayerControlScatterDatum) => number;
}

/** Props of `examples/layer-control/GroupView.vue`. */
export interface LayerControlGroupViewProps extends LayerControlMapViewProps {
  statesGeoJson: FeatureCollection;
  layerGroupConfig: LayerControlGroupConfigItem[];
}

/** Props of `examples/layer-control/FeaturesPanel.vue`. */
export interface LayerControlFeaturesPanelProps {
  groupActive: boolean;
}
