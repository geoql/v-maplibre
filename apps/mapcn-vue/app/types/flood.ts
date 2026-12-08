import type { PickingInfo } from '@deck.gl/core';
import type { CategoryLegendItem, GradientLegendItem } from '@geoql/v-maplibre';
import type { Map as MaplibreMap, MapOptions, PopupOptions } from 'maplibre-gl';

export interface GdacsFloodSeverity {
  severity: number;
  severitytext: string;
  severityunit: string;
}

export interface GdacsAffectedCountry {
  iso2: string;
  iso3: string;
  countryname: string;
}

export interface GdacsFloodProperties {
  eventtype: string;
  eventid: number;
  episodeid: number;
  name: string;
  description: string;
  alertlevel: 'Green' | 'Orange' | 'Red';
  alertscore: number;
  country: string;
  fromdate: string;
  todate: string;
  iscurrent: string;
  iso3: string;
  source: string;
  severitydata: GdacsFloodSeverity;
  affectedcountries: GdacsAffectedCountry[];
}

export interface GdacsFloodFeature {
  type: 'Feature';
  geometry: {
    type: 'Point';
    coordinates: [number, number];
  };
  properties: GdacsFloodProperties;
}

export interface GdacsFloodGeoJSON {
  type: 'FeatureCollection';
  features: GdacsFloodFeature[];
}

export interface GoogleFloodEventInterval {
  startTime: string;
  endTime: string;
}

export type GoogleFloodSeverity =
  | 'FLOOD_SEVERITY_UNSPECIFIED'
  | 'UNKNOWN'
  | 'NO_FLOODING'
  | 'ABOVE_NORMAL'
  | 'SEVERE'
  | 'EXTREME';

export interface GoogleGaugeLocation {
  latitude: number;
  longitude: number;
}

export interface GoogleGauge {
  gaugeId: string;
  location: GoogleGaugeLocation;
  siteName?: string;
  source?: string;
  river?: string;
  qualityVerified?: boolean;
  hasModel?: boolean;
}

export interface GoogleGaugesSearchResponse {
  gauges: GoogleGauge[];
  nextPageToken?: string;
}

export interface GoogleInundationMap {
  severity: GoogleFloodSeverity;
  serializedPolygonId: string;
}

export interface GoogleInundationMapSet {
  inundationMaps: GoogleInundationMap[];
}

export interface GoogleNotificationPolygon {
  serializedPolygonId: string;
}

export interface GoogleNotificationPolygonSet {
  notificationPolygons: GoogleNotificationPolygon[];
}

export interface GoogleFloodStatus {
  gaugeId: string;
  gaugeLocation: GoogleGaugeLocation;
  issuedTime: string;
  severity: GoogleFloodSeverity;
  source?: string;
  qualityVerified?: boolean;
  forecastTimeRange?: GoogleFloodEventInterval;
  forecastChange?: string;
  forecastTrend?: string;
  inundationMapSet?: GoogleInundationMapSet;
  notificationPolygonSet?: GoogleNotificationPolygonSet;
}

export interface GoogleFloodStatusResponse {
  floodStatuses: GoogleFloodStatus[];
  nextPageToken?: string;
}

export interface GoogleForecastIntervalSummary {
  forecastInterval: GoogleFloodEventInterval;
  severity: GoogleFloodSeverity;
}

export interface GoogleForecastSummary {
  severity: GoogleFloodSeverity;
  forecastTimeIntervalSummaries: GoogleForecastIntervalSummary[];
}

export interface GoogleForecastRange {
  value: string;
  forecastStartTime: string;
  forecastEndTime: string;
}

export interface GoogleGaugeForecast {
  issuedTime: string;
  forecastRanges?: GoogleForecastRange[];
  forecastSummary?: GoogleForecastSummary;
}

export interface GoogleGaugeForecastsResponse {
  forecasts: Record<string, { forecasts: GoogleGaugeForecast[] }>;
}

export interface GoogleSignificantEvent {
  eventInterval: GoogleFloodEventInterval;
  affectedCountryCodes: string[];
  affectedPopulation: number;
  areaKm2: number;
  gaugeIds: string[];
  eventPolygonId: string;
}

export interface GoogleSignificantEventsResponse {
  significantEvents: GoogleSignificantEvent[];
  nextPageToken?: string;
}

export interface ParsedFloodPolygon {
  gaugeId: string;
  severity: GoogleFloodSeverity;
  coordinates: [number, number][][];
  serializedPolygonId: string;
}

export interface FloodMarker {
  gaugeId: string;
  coordinates: [number, number];
  severity: GoogleFloodSeverity;
  stationName: string;
  riverId?: string;
  riverName?: string;
  issuedTime: string;
  hasInundationMap: boolean;
}

export interface SelectedGauge {
  gaugeId: string;
  coordinates: [number, number];
  severity: GoogleFloodSeverity;
  stationName: string;
  riverId?: string;
  riverName?: string;
  issuedTime: string;
  hasInundationMap: boolean;
  forecast?: GoogleGaugeForecast;
  forecastLoading: boolean;
}

export interface FloodRegion {
  code: string;
  name: string;
  center: [number, number];
  zoom: number;
}

export interface FloodEvent {
  coordinates: [number, number];
  name: string;
  country: string;
  alertLevel: 'green' | 'orange' | 'red';
  alertScore: number;
  fromDate: string;
  toDate: string;
  isCurrent: boolean;
  severity: number;
  severityText: string;
  source: string;
  eventId: number;
  affectedCountries: string[];
}

export type FloodPoint = [number, number, number, number];

export interface GroundsourceResponse {
  total: number;
  nextCursor: number | null;
  data: FloodPoint[];
}

export type FloodSeverity = 'major' | 'significant' | 'moderate' | 'localized';

export interface SelectedFloodPoint {
  coordinates: [number, number];
  areaKm2: number;
  severity: FloodSeverity;
  year: number;
  locationName: string | null;
  locationLoading: boolean;
}

export interface ReverseGeocodeResult {
  name: string;
  address: Record<string, string | undefined> | null;
  displayName: string | null;
}

export interface FloodYearRange {
  min: number;
  max: number;
}

/** Props of `examples/google-flood/ForecastPanel.vue`. */
export interface GoogleFloodForecastPanelProps {
  regionCode: string;
  floodMarkers: FloodMarker[];
  loading: boolean;
  error: string | null;
  lastFetch: Date | null;
  selectedGauge: SelectedGauge | null;
  significantEvents: GoogleSignificantEvent[];
}

/** Events of `examples/google-flood/ForecastPanel.vue`. */
export interface GoogleFloodForecastPanelEmits {
  regionChange: [code: string];
  refresh: [];
}

/** Props of `examples/google-flood/EventsPanel.vue`. */
export interface GoogleFloodEventsPanelProps {
  events: GoogleSignificantEvent[];
  loading: boolean;
}

/** Props of `examples/google-flood/FloodMap.vue`. */
export interface GoogleFloodMapProps {
  markers: FloodMarker[];
  polygons: ParsedFloodPolygon[];
  selectedGauge: SelectedGauge | null;
  center: [number, number];
  zoom: number;
  getSeverityColor: (
    s: GoogleFloodSeverity,
  ) => [number, number, number, number];
  getSeverityRadius: (s: GoogleFloodSeverity) => number;
}

/** Events of `examples/google-flood/FloodMap.vue`. */
export interface GoogleFloodMapEmits {
  'select-gauge': [marker: FloodMarker];
  'close-popup': [];
}

/** Props of `examples/google-flood/GaugeForecastChart.vue`. */
export interface GoogleFloodGaugeForecastChartProps {
  forecast: GoogleGaugeForecast | undefined;
  loading: boolean;
  selected: boolean;
}

/** Props of `examples/google-flood/NoForecast.vue`. */
export interface GoogleFloodNoForecastProps {
  selected: boolean;
}

/** Emit function of `examples/google-flood/FloodMap.vue`. */
export type GoogleFloodMapEmit = ((
  event: 'select-gauge',
  marker: FloodMarker,
) => void) &
  ((event: 'close-popup') => void);

/** Props of `examples/google-flood/GaugePopup.vue`. */
export interface GoogleFloodGaugePopupProps {
  gauge: SelectedGauge;
}

/** Props of `examples/google-flood/GaugeMeta.vue`. */
export interface GoogleFloodGaugeMetaProps {
  gauge: SelectedGauge;
}

/** Props of `examples/google-flood/InundationLayer.vue`. */
export interface GoogleFloodInundationLayerProps {
  polygons: ParsedFloodPolygon[];
}

/** Props of `examples/google-flood/RegionSelector.vue`. */
export interface GoogleFloodRegionSelectorProps {
  modelValue: string;
}

/** Events of `examples/google-flood/RegionSelector.vue`. */
export interface GoogleFloodRegionSelectorEmits {
  'update:modelValue': [value: string];
}

/** Props of `examples/google-flood/SeverityBadge.vue`. */
export interface GoogleFloodSeverityBadgeProps {
  severity: GoogleFloodSeverity;
  size?: 'sm' | 'md';
}

/** Props of `examples/google-flood/StatusPanel.vue`. */
export interface GoogleFloodStatusPanelProps {
  markers: FloodMarker[];
  loading: boolean;
  error: string | null;
  lastFetch: Date | null;
}

/** Events of `examples/google-flood/StatusPanel.vue`. */
export interface GoogleFloodStatusPanelEmits {
  refresh: [];
}

// ---------------------------------------------------------------------------
// Flood forecasting example contracts
// ---------------------------------------------------------------------------

/** Props of `examples/flood/TimeSlider.vue`. */
export interface FloodTimeSliderProps {
  modelValue: number[];
  min: number;
  max: number;
  loading: boolean;
  yearCounts: number[];
}

/** Events of `examples/flood/TimeSlider.vue`. */
export interface FloodTimeSliderEmits {
  'update:modelValue': [value: number[]];
}

/** One bar of the year histogram in `examples/flood/TimeChart.vue`. */
export interface FloodChartBar {
  year: number;
  x: number;
  width: number;
  y: number;
  height: number;
  selected: boolean;
}

/** Props of `examples/flood/TimeChart.vue`. */
export interface FloodTimeChartProps {
  bars: FloodChartBar[];
  yearCounts: number[];
  modelValue: number[];
  min: number;
  max: number;
  minSpan: number;
}

/** Events of `examples/flood/TimeChart.vue`. */
export interface FloodTimeChartEmits {
  slide: [value: number[] | undefined];
}

/** Props of `examples/flood/TimeHeader.vue`. */
export interface FloodTimeHeaderProps {
  rangeLabel: string;
  loading: boolean;
  isPlaying: boolean;
  playbackProgress: number;
  isFiltered: boolean;
}

/** Props of `examples/flood/PlaybackControls.vue`. */
export interface FloodPlaybackControlsProps {
  isPlaying: boolean;
  speed: number;
  speedOptions: number[];
  min: number;
  max: number;
}

/** Events of `examples/flood/PlaybackControls.vue`. */
export interface FloodPlaybackControlsEmits {
  togglePlay: [];
  reset: [];
  setSpeed: [speed: number];
}

/** Props of `examples/flood/MapContainer.vue`. */
export interface FloodMapContainerProps {
  mapOptions: MapOptions;
  mapKey: string;
  showHeatmap: boolean;
  showScatterplot: boolean;
  gradientLegendItems: GradientLegendItem[];
  categoryLegendItems: CategoryLegendItem[];
  hasData: boolean;
  rawFloodPoints: FloodPoint[];
  getPosition: (d: unknown) => number[];
  getHeatmapWeight: (d: unknown) => number;
  getRadius: (d: unknown) => number;
  getFillColor: (d: unknown) => [number, number, number, number];
  dotStrokeColor: [number, number, number, number];
  heatmapColorRange: [number, number, number][];
  selectedPoint: SelectedFloodPoint | null;
  popupOptions: PopupOptions;
  severityLabel: string;
  severityColorClass: string;
  formattedArea: string;
}

/** Events of `examples/flood/MapContainer.vue`. */
export interface FloodMapContainerEmits {
  loaded: [map: MaplibreMap];
  layerClick: [info: PickingInfo];
  closePopup: [];
}

/** Props of `examples/flood/Layers.vue`. */
export interface FloodLayersProps {
  hasData: boolean;
  rawFloodPoints: FloodPoint[];
  showHeatmap: boolean;
  showScatterplot: boolean;
  getPosition: (d: unknown) => number[];
  getHeatmapWeight: (d: unknown) => number;
  getRadius: (d: unknown) => number;
  getFillColor: (d: unknown) => [number, number, number, number];
  dotStrokeColor: [number, number, number, number];
  heatmapColorRange: [number, number, number][];
}

/** Events of `examples/flood/Layers.vue`. */
export interface FloodLayersEmits {
  layerClick: [info: PickingInfo];
}

/** Props of `examples/flood/Legends.vue`. */
export interface FloodLegendsProps {
  showHeatmap: boolean;
  showScatterplot: boolean;
  gradientLegendItems: GradientLegendItem[];
  categoryLegendItems: CategoryLegendItem[];
}

/** Props of `examples/flood/Popup.vue`. */
export interface FloodPopupProps {
  selectedPoint: SelectedFloodPoint | null;
  popupOptions: PopupOptions;
  severityLabel: string;
  severityColorClass: string;
  formattedArea: string;
}

/** Events of `examples/flood/Popup.vue`. */
export interface FloodPopupEmits {
  close: [];
}

/** Props of `examples/flood/EventCounter.vue`. */
export interface FloodEventCounterProps {
  total: number;
  loading: boolean;
  loaded: number;
  progress: number;
  pointCount: number;
  layerModeLabel: string;
}
