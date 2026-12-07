import type { Map as MaplibreMap, MapOptions } from 'maplibre-gl';
import type {
  CategoryLegendItem,
  GradientLegendItem,
  SizeLegendItem,
} from '@geoql/v-maplibre';
import type { FeatureCollection, MultiPolygon, Point, Polygon } from 'geojson';

export type LegendTab = 'category' | 'gradient' | 'size';

/** Payload of the legend filter event. */
export interface LegendFilter {
  visibleValues: (string | number)[];
  minRange?: number;
  maxRange?: number;
}

/** Filter-change payload emitted by `VControlLegend`. */
export interface LegendFilterChange {
  filter: LegendFilter;
  layerIds: string[];
}

/** Props of `examples/legend/TabSwitcher.vue`. */
export interface LegendTabSwitcherProps {
  tabs: LegendTab[];
  tabLabels: Record<LegendTab, string>;
  activeTab: LegendTab;
}

/** Events of `examples/legend/TabSwitcher.vue`. */
export interface LegendTabSwitcherEmits {
  select: [tab: LegendTab];
}

/** Shared props of the three legend views. */
export interface LegendMapViewProps {
  mapOptions: MapOptions;
  mapKey: string;
}

/** Shared events of the three legend views. */
export interface LegendMapViewEmits {
  loaded: [map: MaplibreMap];
}

/** Props of `examples/legend/CategoryView.vue`. */
export interface LegendCategoryViewProps extends LegendMapViewProps {
  statesGeoJson: FeatureCollection<Polygon | MultiPolygon>;
  categoryLegendItems: CategoryLegendItem[];
}

/** Events of `examples/legend/CategoryView.vue`. */
export interface LegendCategoryViewEmits extends LegendMapViewEmits {
  filterChange: [data: LegendFilterChange];
}

/** Props of `examples/legend/GradientView.vue`. */
export interface LegendGradientViewProps extends LegendMapViewProps {
  statesWithDensity: FeatureCollection<Polygon | MultiPolygon>;
  gradientLegendItem: GradientLegendItem;
}

/** Props of `examples/legend/SizeView.vue`. */
export interface LegendSizeViewProps extends LegendMapViewProps {
  citiesGeoJson: FeatureCollection<Point>;
  sizeLegendItems: SizeLegendItem[];
}
