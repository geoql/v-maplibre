export interface TroopWaypoint {
  id: string;
  position: [number, number];
  label: string;
}

export interface TroopWaypointDatum {
  position: [number, number];
  label: string;
  index: number;
}

export interface TroopLabelDatum {
  position: [number, number];
  text: string;
}

export interface ElevationPoint {
  distance: number;
  altitude: number;
}

export interface RouteStats {
  distanceKm: number;
  timeHours: number;
  elevationGain: number;
  elevationLoss: number;
}

export interface ValhallaRouteLeg {
  shape: string;
  summary: {
    length: number;
    time: number;
    name?: string;
  };
}

export interface ValhallaRouteTrip {
  legs: ValhallaRouteLeg[];
  summary: {
    length: number;
    time: number;
  };
}

export interface ValhallaRouteResponse {
  trip: ValhallaRouteTrip;
}

/** Props of `examples/troop-nav/MapContainer.vue`. */
export interface TroopNavMapContainerProps {
  waypoints: TroopWaypoint[];
  routeCoords: [number, number][];
  isLoading: boolean;
}

/** Events of `examples/troop-nav/MapContainer.vue`. */
export interface TroopNavMapContainerEmits {
  mapClick: [position: [number, number]];
}

/** Props of `examples/troop-nav/Layers.vue`. */
export interface TroopNavLayersProps {
  waypoints: TroopWaypoint[];
  routeCoords: [number, number][];
}

/** Props of `examples/troop-nav/ControlPanel.vue`. */
export interface TroopNavControlPanelProps {
  waypoints: TroopWaypoint[];
  routeStats: RouteStats | null;
  elevationProfile: ElevationPoint[];
}

/** Events of `examples/troop-nav/ControlPanel.vue`. */
export interface TroopNavControlPanelEmits {
  removeWaypoint: [id: string];
  clearRoute: [];
}
/** Props of `examples/troop-nav/WaypointList.vue`. */
export interface TroopNavWaypointListProps {
  waypoints: TroopWaypoint[];
}

/** Events of `examples/troop-nav/WaypointList.vue`. */
export interface TroopNavWaypointListEmits {
  removeWaypoint: [id: string];
}

/** Props of `examples/troop-nav/RouteStats.vue`. */
export interface TroopNavRouteStatsProps {
  routeStats: RouteStats | null;
}

/** Props of `examples/troop-nav/ElevationProfile.vue`. */
export interface TroopNavElevationProfileProps {
  elevationProfile: ElevationPoint[];
}
