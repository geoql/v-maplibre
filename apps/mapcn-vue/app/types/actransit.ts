/**
 * Types for ACTransit real-time bus tracking visualization
 *
 * Data comes from https://actransit.val.run, through the same-origin proxy
 * /api/actransit/<feed>:
 * - /bus_locations - Current bus positions
 * - /bus_locations_history - Historical positions
 * - /route_stop_predictions - Stop locations and route info
 */

import type { PickingInfo } from '@deck.gl/core';
import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { Map as MapLibreMap, MapOptions } from 'maplibre-gl';

/**
 * Raw bus vehicle data from the GTFS-realtime API
 */
export interface ACTransitVehiclePosition {
  latitude: number;
  longitude: number;
  bearing?: number;
  speed?: number;
}

export interface ACTransitTrip {
  tripId: string;
  routeId: string;
}

export interface ACTransitVehicle {
  trip?: ACTransitTrip;
  position: ACTransitVehiclePosition;
  timestamp: number;
}

export interface ACTransitBusData {
  vehicle: ACTransitVehicle;
}

/**
 * Processed bus feature for deck.gl visualization
 */
export interface BusFeature {
  tripId: string;
  routeId: string;
  coordinates: [number, number];
  bearing: number;
  speed: number;
  timestamp: number;
}

/**
 * Processed bus trail (history) for deck.gl PathLayer
 */
export interface BusTrail {
  tripId: string;
  routeId: string;
  path: [number, number][];
  timestamps: number[];
}

/**
 * Stop information from route_stop_predictions API
 */
export interface ACTransitStop {
  stpid: string;
  stpnm: string;
  lat: number;
  lon: number;
  geoid?: string;
}

export interface ACTransitStopResponse {
  'bustime-response': {
    stops: ACTransitStop[];
  };
}

export interface ACTransitRouteStopPrediction {
  routeName: string;
  processedStops: ACTransitStopResponse;
}

/**
 * Processed stop feature for deck.gl visualization
 */
export interface StopFeature {
  stpid: string;
  name: string;
  coordinates: [number, number];
  routeNames: string[];
}

/**
 * Trip average speed tracking
 */
export interface TripAverageSpeeds {
  [tripId: string]: number;
}

/**
 * Active stop filter state
 */
export interface ActiveStopFilter {
  stpid: string;
  routeNames: string[];
}

/** One entry of a deck.gl icon atlas mapping. */
export interface BusIconMappingEntry {
  x: number;
  y: number;
  width: number;
  height: number;
  mask: boolean;
}

export type BusIconMapping = Record<string, BusIconMappingEntry>;

// ---------------------------------------------------------------------------
// Example component contracts
// ---------------------------------------------------------------------------

/** Props of `examples/actransit/ControlPanel.vue`. */
export interface ActransitControlPanelProps {
  busCount: number;
  totalBuses: number;
  loading: boolean;
  error: string | null;
  routeFilter: string;
  selectedBus: BusFeature | null;
  tripAverageSpeeds: TripAverageSpeeds;
}

/** Events of `examples/actransit/ControlPanel.vue`. */
export interface ActransitControlPanelEmits {
  'update:routeFilter': [value: string];
  refresh: [];
  clearFilters: [];
}

/** Props of `examples/actransit/MapContainer.vue`. */
export interface ActransitMapContainerProps {
  mapOptions: MapOptions;
  mapKey: string;
  selectedTrail: BusTrail | null;
  trails: BusTrail[];
  buses: BusFeature[];
  stops: StopFeature[];
  showStops: boolean;
  busIconAtlas: string | null;
  busIconMapping: BusIconMapping;
  transitLegendItems: CategoryLegendItem[];
  getTrailPath: (d: unknown) => [number, number][];
  getTrailColor: (d: unknown) => [number, number, number, number];
  getTrailWidth: (d: unknown) => number;
  getBusPosition: (d: unknown) => [number, number];
  getBusSize: (d: unknown) => number;
  getBusAngle: (d: unknown) => number;
  getStopPosition: (d: unknown) => [number, number];
  getStopColor: () => [number, number, number, number];
}

/** Events of `examples/actransit/MapContainer.vue`. */
export interface ActransitMapContainerEmits {
  loaded: [map: MapLibreMap];
  busClick: [info: PickingInfo];
  stopClick: [info: PickingInfo];
}

/** Props of `examples/actransit/SelectedBus.vue`. */
export interface ActransitSelectedBusProps {
  bus: BusFeature;
  averageSpeed: number | undefined;
}

/** Props of `examples/actransit/BusPopup.vue`. */
export interface ActransitBusPopupProps {
  bus: BusFeature | null;
  avgSpeed: number | null;
  msToMph: (ms: number) => number;
}

/** Events of `examples/actransit/BusPopup.vue`. */
export interface ActransitBusPopupEmits {
  close: [];
}

/** Props of `examples/actransit/StopPopup.vue`. */
export interface ActransitStopPopupProps {
  stop: StopFeature | null;
  busSelected: boolean;
}

/** Events of `examples/actransit/StopPopup.vue`. */
export interface ActransitStopPopupEmits {
  close: [];
}
