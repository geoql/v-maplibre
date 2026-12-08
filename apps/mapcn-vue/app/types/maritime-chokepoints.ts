export type ChokepointVesselType = 'tanker' | 'cargo' | 'container' | 'patrol';

export interface ChokepointVesselPosition {
  lng: number;
  lat: number;
  vesselId: string;
  type: ChokepointVesselType;
}

export interface StsEvent {
  id: string;
  midpointLng: number;
  midpointLat: number;
  vessel1Name: string;
  vessel2Name: string;
  risk: number;
}

export interface Chokepoint {
  id: string;
  name: string;
  center: [number, number];
  zoom: number;
  lane: [number, number][];
}

export interface ChokepointStats {
  totalVessels: number;
  densityPeak: number;
  stsEvents: number;
  activeChokepoint: string;
}

export interface StsEventDatum {
  lng: number;
  lat: number;
  id: string;
  vessel1Name: string;
  vessel2Name: string;
  risk: number;
}

export interface LanePathDatum {
  path: [number, number][];
}

/** Props of `examples/chokepoints/ControlPanel.vue`. */
export interface ChokepointsControlPanelProps {
  chokepoints: Chokepoint[];
  selectedId: string;
  showSts: boolean;
  hexagonRadius: number;
  elevationScale: number;
  isPlaying: boolean;
  stats: ChokepointStats;
}

/** Events of `examples/chokepoints/ControlPanel.vue`. */
export interface ChokepointsControlPanelEmits {
  selectChokepoint: [id: string];
  toggleSts: [];
  setHexagonRadius: [value: number];
  setElevationScale: [value: number];
  play: [];
  pause: [];
  reset: [];
}

/** Props of `examples/chokepoints/MapContainer.vue`. */
export interface ChokepointsMapContainerProps {
  chokepoint: Chokepoint;
  vesselPositions: ChokepointVesselPosition[];
  stsEventData: StsEventDatum[];
  lanePath: LanePathDatum;
  loopedTime: number;
  hexagonRadius: number;
  elevationScale: number;
  showSts: boolean;
}

/** Props of `examples/chokepoints/Layers.vue`. */
export type ChokepointsLayersProps = Omit<
  ChokepointsMapContainerProps,
  'chokepoint'
>;

/** Props of `examples/chokepoints/RadiusControls.vue`. */
export interface ChokepointsRadiusControlsProps {
  hexagonRadius: number;
  elevationScale: number;
}

/** Events of `examples/chokepoints/RadiusControls.vue`. */
export interface ChokepointsRadiusControlsEmits {
  setHexagonRadius: [value: number];
  setElevationScale: [value: number];
}

/** Props of `examples/chokepoints/PlaybackControls.vue`. */
export interface ChokepointsPlaybackControlsProps {
  showSts: boolean;
  isPlaying: boolean;
}

/** Events of `examples/chokepoints/PlaybackControls.vue`. */
export interface ChokepointsPlaybackControlsEmits {
  toggleSts: [];
  play: [];
  pause: [];
  reset: [];
}

/** Props of `examples/chokepoints/StatsGrid.vue`. */
export interface ChokepointsStatsGridProps {
  stats: ChokepointStats;
}
