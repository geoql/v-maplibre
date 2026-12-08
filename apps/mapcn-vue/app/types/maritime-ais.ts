import type { Map as MaplibreMap } from 'maplibre-gl';

export type VesselType = 'cargo' | 'tanker' | 'fishing' | 'naval' | 'passenger';

export interface Vessel {
  id: string;
  mmsi: string;
  name: string;
  type: VesselType;
  flag: string;
  lng: number;
  lat: number;
  heading: number;
  speedKnots: number;
  dark: boolean;
  color: [number, number, number];
  track: [number, number][];
}

export interface VesselPosition {
  lng: number;
  lat: number;
  heading: number;
  speedKnots: number;
}

export interface VesselPositionDatum {
  lng: number;
  lat: number;
  vesselId: string;
  type: VesselType;
  dark: boolean;
}

export interface VesselLabelDatum {
  position: [number, number];
  text: string;
}

export interface TripDatum {
  vesselId: string;
  path: [number, number][];
  timestamps: number[];
}

export interface WakeArcDatum {
  source: [number, number];
  target: [number, number];
  sourceColor: [number, number, number, number];
  targetColor: [number, number, number, number];
}

export interface MaritimeAisStats {
  totalTracked: number;
  darkVessels: number;
  naval: number;
  avgSpeed: number;
}

/** One row of the vessel-type filter list. */
export interface VesselTypeConfig {
  type: VesselType;
  label: string;
  icon: string;
  color: string;
}

/** Props of `examples/ais-globe/ControlPanel.vue`. */
export interface AisGlobeControlPanelProps {
  activeVesselTypes: Set<VesselType>;
  highlightDarkOnly: boolean;
  isPlaying: boolean;
  speed: number;
  stats: MaritimeAisStats;
}

/** Events of `examples/ais-globe/ControlPanel.vue`. */
export interface AisGlobeControlPanelEmits {
  play: [];
  pause: [];
  reset: [];
  setSpeed: [speed: number];
  toggleVesselType: [type: VesselType];
  toggleDarkOnly: [];
}

/** Props of `examples/ais-globe/MapContainer.vue`. */
export interface AisGlobeMapContainerProps {
  vessels: Vessel[];
  positions: Record<string, VesselPosition>;
  tripData: TripDatum[];
  loopedTime: number;
}

/** Props of `examples/ais-globe/Layers.vue`. */
export interface AisGlobeLayersProps extends AisGlobeMapContainerProps {
  cameraLng: number;
  cameraLat: number;
}

/** Props of `examples/ais-globe/MapEnhancer.vue`. */
export interface AisGlobeMapEnhancerProps {
  map: MaplibreMap | null;
}

/** Props of `examples/ais-globe/VesselTypeList.vue`. */
export interface AisGlobeVesselTypeListProps {
  activeVesselTypes: Set<VesselType>;
}

/** Events of `examples/ais-globe/VesselTypeList.vue`. */
export interface AisGlobeVesselTypeListEmits {
  toggleVesselType: [type: VesselType];
}

/** Props of `examples/ais-globe/PlaybackControls.vue`. */
export interface AisGlobePlaybackControlsProps {
  isPlaying: boolean;
  speed: number;
}

/** Events of `examples/ais-globe/PlaybackControls.vue`. */
export interface AisGlobePlaybackControlsEmits {
  play: [];
  pause: [];
  reset: [];
  setSpeed: [speed: number];
}

/** Props of `examples/ais-globe/StatsGrid.vue`. */
export interface AisGlobeStatsGridProps {
  stats: MaritimeAisStats;
}
