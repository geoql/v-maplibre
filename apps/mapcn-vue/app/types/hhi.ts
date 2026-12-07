/**
 * HHI (Herfindahl-Hirschman Index) Map types
 * For US Vehicle Market Concentration map example
 */

import type { GradientLegendItem } from '@geoql/v-maplibre';
import type {
  FillLayerSpecification,
  LngLatLike,
  MapLayerMouseEvent,
  MapOptions,
  PopupOptions,
  VectorSourceSpecification,
} from 'maplibre-gl';

export interface HhiConfig {
  groupVars: GroupVar[];
  hhiVars: HhiVar[];
  years: number[];
}

export interface GroupVar {
  label: string;
  code: string;
  levels: Level[];
  excludeHhi?: string;
}

export interface Level {
  label: string;
  code: string;
}

export interface HhiVar {
  label: string;
  code: string;
}

export interface HhiDataProperties {
  [key: string]: number | null;
}

/** One option of a HHI select field. */
export interface HhiSelectOption {
  label: string;
  code: string;
}

/** Props of `examples/hhi/SelectField.vue`. */
export interface HhiSelectFieldProps {
  label: string;
  options: HhiSelectOption[];
}

/** Props of `examples/hhi/MapContainer.vue`. */
export interface HhiMapContainerProps {
  mapOptions: MapOptions;
  mapKey: string;
  hhiSource: VectorSourceSpecification;
  hhiLayer: FillLayerSpecification;
  legendItems: GradientLegendItem[];
  popupVisible: boolean;
  hoveredHhi: number | null;
  popupLngLat: LngLatLike;
  popupOptions: PopupOptions;
}

/** Events of `examples/hhi/MapContainer.vue`. */
export interface HhiMapContainerEmits {
  tractHover: [event: MapLayerMouseEvent];
  tractLeave: [];
}

/** Props of `examples/hhi/SidePanel.vue`. */
export interface HhiSidePanelProps {
  hhiConfig: HhiConfig;
  currentLevels: Level[];
  currentHhiVars: HhiVar[];
  columnName: string;
}
