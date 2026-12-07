// Tab navigation
import type { Map as MaplibreMap, MapOptions } from 'maplibre-gl';
import type { PickingInfo } from '@deck.gl/core';
import type { TableLegendItem } from '@geoql/v-maplibre';
import type {
  Feature,
  FeatureCollection,
  MultiPolygon,
  Polygon,
} from 'geojson';

export type ChoroplethTabType = 'maplibre' | 'deckgl';

export const TAB_TO_QUERY: Record<ChoroplethTabType, string> = {
  maplibre: 'maplibre',
  deckgl: 'deck.gl',
};

export const QUERY_TO_TAB: Record<string, ChoroplethTabType> = {
  maplibre: 'maplibre',
  'deck.gl': 'deckgl',
};

// State data for choropleth
export interface StateProperties {
  name: string;
  value: number;
  abbr: string;
  fillColor?: string;
}

// Color scale threshold
export interface ColorThreshold {
  threshold: number;
  color: string;
}

// State feature used by the choropleth example
export interface StateFeatureProperties {
  name: string;
  rate: number;
  fillColor?: string;
}

export type StateFeature = Feature<
  Polygon | MultiPolygon,
  StateFeatureProperties
>;

// ---------------------------------------------------------------------------
// Example component contracts
// ---------------------------------------------------------------------------

/** Props of `examples/choropleth/TabSwitcher.vue`. */
export interface ChoroplethTabSwitcherProps {
  tabs: ChoroplethTabType[];
  activeTab: ChoroplethTabType;
}

/** Events of `examples/choropleth/TabSwitcher.vue`. */
export interface ChoroplethTabSwitcherEmits {
  select: [tab: ChoroplethTabType];
}

/** Shared events of the two choropleth map views. */
export interface ChoroplethMapViewEmits {
  loaded: [map: MaplibreMap];
}

/** Props of `examples/choropleth/MapLibreView.vue`. */
export interface ChoroplethMapLibreViewProps {
  mapOptions: MapOptions;
  mapKey: string;
  statesGeoJson: FeatureCollection<
    Polygon | MultiPolygon,
    StateFeatureProperties
  >;
  isDark: boolean;
  tableLegendItems: TableLegendItem[];
}

/** Props of `examples/choropleth/DeckglView.vue`. */
export interface ChoroplethDeckglViewProps {
  mapOptions: MapOptions;
  mapKey: string;
  statesGeoJson: FeatureCollection<
    Polygon | MultiPolygon,
    StateFeatureProperties
  >;
  isDark: boolean;
  tableLegendItems: TableLegendItem[];
  getDeckFillColor: (feature: Feature) => [number, number, number, number];
}

/** Events of `examples/choropleth/DeckglView.vue`. */
export interface ChoroplethDeckglViewEmits extends ChoroplethMapViewEmits {
  hover: [info: PickingInfo];
}

/** Props of `examples/choropleth/HoverCard.vue`. */
export interface ChoroplethHoverCardProps {
  state: StateFeatureProperties;
}

/** Props of `examples/choropleth/LoadState.vue`. */
export interface ChoroplethLoadStateProps {
  isLoading: boolean;
  error: string | null;
}
