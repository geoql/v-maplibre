export type ShipType = 'naval' | 'merchant' | 'fishing' | 'suspicious';

export interface Ship {
  id: string;
  type: ShipType;
  callsign: string;
  color: [number, number, number];
  route: [number, number][];
}

export interface ShipPosition {
  lng: number;
  lat: number;
  heading: number;
  speed: number;
}

export interface CoastalRadar {
  id: string;
  name: string;
  position: [number, number];
  rangeKm: number;
}

export interface EezBoundary {
  polygon: [number, number][];
}

export interface MaritimeStats {
  totalShips: number;
  inEez: number;
  radarCoverage: number;
  suspicious: number;
}

export interface ShipPositionDatum {
  lng: number;
  lat: number;
  shipId: string;
  type: ShipType;
  selected: boolean;
}

export interface ShipLabelDatum {
  position: [number, number];
  text: string;
}

export interface RadarCircleDatum {
  polygon: [number, number][];
  name: string;
}

export interface MaritimeTripDatum {
  shipId: string;
  path: [number, number][];
  timestamps: number[];
}

/** Props of `examples/maritime/ControlPanel.vue`. */
export interface MaritimeControlPanelProps {
  activeShipTypes: Set<ShipType>;
  isPlaying: boolean;
  speed: number;
  stats: MaritimeStats;
}

/** Events of `examples/maritime/ControlPanel.vue`. */
export interface MaritimeControlPanelEmits {
  play: [];
  pause: [];
  reset: [];
  setSpeed: [speed: number];
  toggleShipType: [type: ShipType];
}

/** One row of the ship-type filter list. */
export interface MaritimeShipTypeConfig {
  type: ShipType;
  label: string;
  icon: string;
  color: string;
}

/** Props of `examples/maritime/MapContainer.vue`. */
export interface MaritimeMapContainerProps {
  ships: Ship[];
  positions: Record<string, ShipPosition>;
  eezBoundary: EezBoundary;
  radars: CoastalRadar[];
  radarCircles: RadarCircleDatum[];
  tripData: MaritimeTripDatum[];
  loopedTime: number;
}

/** Props of `examples/maritime/Layers.vue`. */
export type MaritimeLayersProps = MaritimeMapContainerProps;

/** Props of `examples/maritime/ShipTypeList.vue`. */
export interface MaritimeShipTypeListProps {
  activeShipTypes: Set<ShipType>;
}

/** Events of `examples/maritime/ShipTypeList.vue`. */
export interface MaritimeShipTypeListEmits {
  toggleShipType: [type: ShipType];
}

/** Props of `examples/maritime/PlaybackControls.vue`. */
export interface MaritimePlaybackControlsProps {
  isPlaying: boolean;
  speed: number;
}

/** Events of `examples/maritime/PlaybackControls.vue`. */
export interface MaritimePlaybackControlsEmits {
  play: [];
  pause: [];
  reset: [];
  setSpeed: [speed: number];
}

/** Props of `examples/maritime/StatsGrid.vue`. */
export interface MaritimeStatsGridProps {
  stats: MaritimeStats;
}
