import type { DeepReadonly, EmitFn } from 'vue';
import type {
  ExpressionSpecification,
  Map as MaplibreMap,
  MapOptions,
} from 'maplibre-gl';
import type { Feature, FeatureCollection, MultiPolygon } from 'geojson';

// ---------------------------------------------------------------------------
// Köppen-Geiger climate classification
// ---------------------------------------------------------------------------

/** Numeric ID used as pixel value in the Beck raster and in GeoJSON properties. */
export type KoppenClassId = number;

export interface KoppenClass {
  /** Abbreviation, e.g. "Cfa" */
  symbol: string;
  /** Human-readable name, e.g. "Temperate, no dry season, hot summer" */
  name: string;
  /** CSS-compatible color string, e.g. "rgb(200, 255, 80)" */
  color: string;
}

/** Index from class ID (1..30) to Köppen metadata. */
export type KoppenClassesIndex = Record<KoppenClassId, KoppenClass>;

// ---------------------------------------------------------------------------
// GeoJSON feature types
// ---------------------------------------------------------------------------

export interface ZoneFeatureProperties {
  iso3: string;
  name: string;
  koppen_class: number;
  area_km2: number;
}

export type ZoneFeature = Feature<MultiPolygon, ZoneFeatureProperties>;

export type ZoneFeatureCollection = FeatureCollection<
  MultiPolygon,
  ZoneFeatureProperties
>;

// ---------------------------------------------------------------------------
// Exemplar types (per-class top countries by area)
// ---------------------------------------------------------------------------

export interface Exemplar {
  iso3: string;
  name: string;
  area_km2: number;
}

/** Per-class ranked list (top 8 by area). */
export type ExemplarsByClass = Record<KoppenClassId, Exemplar[]>;

// ---------------------------------------------------------------------------
// Country indexing
// ---------------------------------------------------------------------------

export interface CountryEntry {
  name: string;
  features: ZoneFeature[];
}

export type CountriesByIso = Map<string, CountryEntry>;

export interface CountryBreakdown {
  name: string;
  total: number; // total area_km2
  /** Top-3 climate classes by area fraction, sorted descending. */
  top: CountryTopClass[];
}

export interface CountryTopClass {
  klass: KoppenClassId;
  fraction: number;
}

// ---------------------------------------------------------------------------
// Per-country selection state
// ---------------------------------------------------------------------------

export interface ClassState {
  exemplars: Exemplar[];
  /** Current shuffle offset into exemplars (user intent). */
  index: number;
}

export interface ClassContext {
  exemplar: Exemplar;
  /** Share of selected country's total area. */
  fraction: number;
  /** Next 3 runners-up for display. */
  runnersUp: Exemplar[];
}

/** "Part" = one connected component (island, territory, etc.) of a zone. */
export interface PartCandidate {
  klass: KoppenClassId;
  /** polylabel anchor [lng, lat]. */
  anchor: [number, number];
  partArea: number;
  featureTotal: number;
  featureParts: number;
}

export interface LabelCluster {
  klass: KoppenClassId;
  anchor: [number, number];
  totalArea: number;
  partCount: number;
}

export interface RegionLabel {
  klass: KoppenClassId;
  anchor: [number, number];
  /** Country name to display ("Climate of …"). */
  exemplarName: string;
  /** Priority for collision pass: 1 = top-3 class, 0 = rest. */
  prio: boolean;
}

// ---------------------------------------------------------------------------
// Treemap
// ---------------------------------------------------------------------------

export interface TreemapCell {
  klass: KoppenClassId;
  fraction: number;
  x: number;
  y: number;
  w: number;
  h: number;
  tiny: boolean;
}

// ---------------------------------------------------------------------------
// Top-level selection state
// ---------------------------------------------------------------------------

export interface SelectedCountry {
  iso: string;
  name: string;
  features: ZoneFeature[];
  /** Per-class shuffle state. */
  classes: Map<KoppenClassId, ClassState>;
  /** Computed per-class labels (greedy dedupe applied). */
  context: Map<KoppenClassId, ClassContext>;
  /** Cached part candidates for label placement. */
  partCandidates: PartCandidate[] | null;
}

// ---------------------------------------------------------------------------
// Hover state
// ---------------------------------------------------------------------------

export interface HoverState {
  iso: string;
  klass: KoppenClassId;
  lngLat: { lng: number; lat: number };
}

// ---------------------------------------------------------------------------
// Detail view state
// ---------------------------------------------------------------------------

export interface DetailView {
  klass: KoppenClassId;
}

// ---------------------------------------------------------------------------
// Example component contracts
// ---------------------------------------------------------------------------

export interface CountryOption {
  iso: string;
  name: string;
}

/** Props of `examples/climate/TopBar.vue`. */
export interface ClimateTopBarProps {
  countryOptions: CountryOption[];
  selectedIso: string | null;
  hasSelection: boolean;
}

/** Events of `examples/climate/TopBar.vue`. */
export interface ClimateTopBarEmits {
  selectCountry: [iso: string];
  randomCountry: [];
  shuffleAll: [];
  clearSelection: [];
}

/** Props of `examples/climate/Widget.vue`. */
export interface ClimateWidgetProps {
  countryName: string;
  treemapCells: TreemapCell[];
  detailView: DetailView | null;
  detailContext: ClassContext | null;
  containerW: number;
  containerH: number;
}

/** Events of `examples/climate/Widget.vue`. */
export interface ClimateWidgetEmits {
  openDetail: [klass: KoppenClassId];
  closeDetail: [];
  shuffleOne: [klass: KoppenClassId];
  hoverKlass: [klass: KoppenClassId | null];
}

/** Props of `examples/climate/BottomSheet.vue`. */
export interface ClimateBottomSheetProps {
  open: boolean;
  countryName: string;
  detailKlass: KoppenClassId | null;
  detailContext: ClassContext | null;
  html: string | null;
}

/** Events of `examples/climate/BottomSheet.vue`. */
export interface ClimateBottomSheetEmits {
  close: [];
  shuffleOne: [klass: KoppenClassId];
}

/** Props of `examples/climate/Detail.vue`. */
export interface ClimateDetailProps {
  detailKlass: KoppenClassId;
  detailContext: ClassContext;
  countryName: string;
}

/** Events of `examples/climate/Detail.vue`. */
export interface ClimateDetailEmits {
  shuffleOne: [klass: KoppenClassId];
}

/** Props of `examples/climate/TreemapDetail.vue`. */
export interface ClimateTreemapDetailProps {
  detailView: DetailView;
  detailContext: ClassContext;
  countryName: string;
}

/** Events of `examples/climate/TreemapDetail.vue`. */
export interface ClimateTreemapDetailEmits {
  closeDetail: [];
  shuffleOne: [klass: KoppenClassId];
}

/** Props of `examples/climate/MethodologyPopover.vue`. */
export interface ClimateMethodologyPopoverProps {
  open: boolean;
}

/** Events of `examples/climate/MethodologyPopover.vue`. */
export interface ClimateMethodologyPopoverEmits {
  close: [];
}

/** Events of `examples/climate/FooterCredit.vue`. */
export interface ClimateFooterCreditEmits {
  openMethodology: [];
}

/** Props of `examples/climate/MapContainer.vue`. */
export interface ClimateMapContainerProps {
  mapOptions: MapOptions;
  zones: ZoneFeatureCollection | null;
  fillColorExpression: ExpressionSpecification;
  fillOpacityExpression: ExpressionSpecification | number;
  selectedIso: string | null;
  countryOutlineSource: FeatureCollection | null;
  regionLabels: RegionLabel[];
  selectedCountry: DeepReadonly<SelectedCountry> | null;
  hoverState: HoverState | null;
  hoverPopupHtml: string | null;
  hoverPopupLngLat: HoverState['lngLat'] | null;
  isMobile: boolean;
}

/** Events of `examples/climate/MapContainer.vue`. */
export interface ClimateMapContainerEmits {
  mapLoad: [map: MaplibreMap];
  mapUnload: [];
  mapClick: [iso: string, klass: number, lngLat: HoverState['lngLat']];
  mapMouseMove: [iso: string, klass: number, lngLat: HoverState['lngLat']];
  mapMouseLeave: [];
  labelClick: [klass: number];
  labelShuffle: [klass: number];
}

/** Emit function of `examples/climate/MapContainer.vue`. */
export type ClimateMapContainerEmit = EmitFn<ClimateMapContainerEmits>;

/** Marker ref setter from a `VMarker` slot. */
export type ClimateMarkerRefSetter = (el: Element | null) => void;

/** Props of `examples/climate/RegionLabel.vue`. */
export interface ClimateRegionLabelProps {
  label: RegionLabel;
  setRef: ClimateMarkerRefSetter;
}

/** Events of `examples/climate/RegionLabel.vue`. */
export interface ClimateRegionLabelEmits {
  click: [event: Event];
  shuffle: [event: Event];
}

/** Props of `examples/climate/LoadState.vue`. */
export interface ClimateLoadStateProps {
  isLoading: boolean;
  error: string | null;
}

/** Props of `examples/climate/SidePanel.vue`. */
export interface ClimateSidePanelProps {
  countryOptions: CountryOption[];
  selectedIso: string | null;
  hasSelection: boolean;
  opacityModel: number[];
  opacityPct: number;
  selectedCountryName: string | null;
  treemapCells: TreemapCell[];
  detailView: DetailView | null;
  detailContext: ClassContext | null;
  treemapContainerW: number;
  treemapContainerH: number;
}

/** Events of `examples/climate/SidePanel.vue`. */
export interface ClimateSidePanelEmits {
  selectCountry: [iso: string];
  randomCountry: [];
  shuffleAll: [];
  clearSelection: [];
  openDetail: [klass: KoppenClassId];
  closeDetail: [];
  shuffleOne: [klass: KoppenClassId];
}

/** Props of `examples/climate/Overlays.vue`. */
export interface ClimateOverlaysProps {
  isSmallScreen: boolean;
  methodologyOpen: boolean;
  sheetOpen: boolean;
  countryName: string;
  detailKlass: KoppenClassId | null;
  detailContext: ClassContext | null;
  html: string | null;
}

/** Events of `examples/climate/Overlays.vue`. */
export interface ClimateOverlaysEmits {
  openMethodology: [];
  closeMethodology: [];
  closeSheet: [];
  shuffleOne: [klass: KoppenClassId];
}
