/**
 * Route-related types for Valhalla routing examples
 */

// Route Planning types
export interface RouteOption {
  coordinates: [number, number][];
  duration: number;
  distance: number;
}

// Multi-stop types
export interface RouteStop {
  name: string;
  coordinates: [number, number];
  icon: string;
  type: 'start' | 'waypoint' | 'end';
}

export interface RouteLegInfo {
  distance: number;
  duration: number;
  summary: string;
}

// Trip Planner types
export type TripActivityType = 'Attraction' | 'Dining';

export interface TripActivity {
  name: string;
  type: TripActivityType;
  time: string;
  coordinates: [number, number];
}

export interface TripStay {
  name: string;
  price: string;
  coordinates: [number, number];
}

export interface TripDayPlan {
  day: number;
  title: string;
  activities: TripActivity[];
  stay: TripStay;
}

export interface TripHighlight {
  name: string;
  coordinates: [number, number];
}

export interface TripData {
  title: string;
  duration: string;
  budget: string;
  highlights: TripHighlight[];
  days: TripDayPlan[];
  routeWaypoints: [number, number][];
}

// Delivery tracking types
export interface DeliveryRouteInfo {
  distance: number;
  duration: number;
}

export interface DeliveryLocation {
  coordinates: [number, number];
}

// Activity badge styling
export interface ActivityBadgeStyle {
  bg: string;
  text: string;
  icon: string;
}

// Valhalla API response types
export interface ValhallaLocation {
  original_index: number;
}

export interface ValhallaLegSummary {
  length: number;
  time: number;
  name?: string;
}

export interface ValhallaLeg {
  shape: string;
  summary: ValhallaLegSummary;
}

export interface ValhallaTripSummary {
  length: number;
  time: number;
}

export interface ValhallaTrip {
  legs: ValhallaLeg[];
  summary: ValhallaTripSummary;
  locations?: ValhallaLocation[];
}

export interface ValhallaAlternate {
  trip: ValhallaTrip;
}

export interface ValhallaResponse {
  trip: ValhallaTrip;
  alternates?: ValhallaAlternate[];
}

/** Props of `examples/route/DayCardList.vue`. */
export interface RouteDayCardListProps {
  days: TripDayPlan[];
  expandedDays: Set<number>;
  chevronClass: (day: number) => string;
  badgeClass: (type: TripActivityType) => string;
  badgeClasses: (type: TripActivityType) => ActivityBadgeStyle;
  toggleDay: (day: number) => void;
}

/** Props of `examples/route/TripPanel.vue`. */
export interface RouteTripPanelProps {
  open: boolean;
  toggleClass: Record<string, boolean>;
  trip: TripData | null;
  loading: boolean;
  daysProps: RouteDayCardListProps;
}

/** Events of `examples/route/TripPanel.vue`. */
export interface RouteTripPanelEmits {
  toggle: [];
  regenerate: [];
}

/** Props of `examples/route/TripOverlays.vue`. */
export interface RouteTripOverlaysProps {
  loading: boolean;
  error: string | null;
}

/** Events of `examples/route/TripOverlays.vue`. */
export interface RouteTripOverlaysEmits {
  retry: [];
}

/** Props of `examples/route/SummaryPanel.vue`. */
export interface RouteSummaryPanelProps {
  open: boolean;
  toggleClass: Record<string, boolean>;
  summaryProps: RouteTripSummaryProps;
  journeyProps: RouteJourneyListProps;
}

/** Events of `examples/route/SummaryPanel.vue`. */
export interface RouteSummaryPanelEmits {
  toggle: [];
}

/** Props of `examples/route/TripSummary.vue`. */
export interface RouteTripSummaryProps {
  loading: boolean;
  totalDuration: number;
  totalDistance: number;
  stopCount: number;
  optimized: boolean;
}

/** Props of `examples/route/JourneyList.vue`. */
export interface RouteJourneyListProps {
  stops: RouteStop[];
  legs: RouteLegInfo[];
  badgeClass: (stop: RouteStop) => string;
  iconClass: (stop: RouteStop) => string;
  arrivalTime: (index: number) => string;
  legDuration: (index: number) => number;
  legDistance: (index: number) => number;
}

/** Props of `examples/route/TripPanel.vue`. */
export interface RouteTripPanelProps {
  open: boolean;
  toggleClass: Record<string, boolean>;
  trip: TripData | null;
  loading: boolean;
  daysProps: RouteDayCardListProps;
}

/** Events of `examples/route/TripPanel.vue`. */
export interface RouteTripPanelEmits {
  toggle: [];
}

/** Props of `examples/route/StopMarker.vue`. */
export interface RouteStopMarkerProps {
  setRef: RouteMarkerRefSetter;
  index: number;
  stop: RouteStop;
  markerClass: (stop: RouteStop) => string;
}

/** Marker ref setter shared by the route example tabs. */
export type RouteMarkerRefSetter = (el: Element | null) => void;

/** Props of `examples/route/PlaybackControls.vue`. */
export interface RoutePlaybackControlsProps {
  isPlaying: boolean;
  progress: number;
  speed: number;
  routeInfo: { distance: number; duration: number } | null;
  hasRoute: boolean;
  speedOptions: number[];
  speedClass: (speed: number) => string;
}

/** Events of `examples/route/PlaybackControls.vue`. */
export interface RoutePlaybackControlsEmits {
  togglePlay: [];
  stop: [];
  seek: [value: number];
  setSpeed: [speed: number];
}

/** Props of `examples/route/EndpointPin.vue`. */
export interface RouteEndpointPinProps {
  setRef: RouteMarkerRefSetter;
  label: string;
  icon: string;
  circleClass: string;
}

/** Props of `examples/route/TruckMarker.vue`. */
export interface RouteTruckMarkerProps {
  setRef: RouteMarkerRefSetter;
  routeInfo: DeliveryRouteInfo | null;
}

/** Props of `examples/route/OptionsPanel.vue`. */
export interface RouteOptionsPanelProps {
  open: boolean;
  loading: boolean;
  routes: RouteOption[];
  selectedIndex: number;
  optionClass: (index: number) => string;
  toggleClass: Record<string, boolean>;
}

/** Events of `examples/route/OptionsPanel.vue`. */
export interface RouteOptionsPanelEmits {
  select: [index: number];
  toggle: [];
}

/** Props of `examples/route/DeliveryPanel.vue`. */
export interface RouteDeliveryPanelProps {
  open: boolean;
  routeInfo: DeliveryRouteInfo | null;
  loading: boolean;
  toggleClass: Record<string, boolean>;
}

/** Events of `examples/route/DeliveryPanel.vue`. */
export interface RouteDeliveryPanelEmits {
  toggle: [];
}

/** Props of `examples/route/OriginMarker.vue` and `DestinationMarker.vue`. */
export interface RouteEndpointMarkerProps {
  setRef: RouteMarkerRefSetter;
}
