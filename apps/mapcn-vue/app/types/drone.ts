export interface DronePosition {
  lng: number;
  lat: number;
  bearing: number;
}

export interface DroneFlightPath {
  coordinates: [number, number][];
  totalDistance: number;
}

export interface DroneAnimationState {
  isPlaying: boolean;
  progress: number;
  currentIndex: number;
  speed: number;
  elapsedTime: number;
}

export interface DroneFlightStats {
  totalDistance: number;
  currentSpeed: number;
  altitude: number;
  progress: number;
  elapsedTime: number;
}

export interface DroneTrip {
  path: [number, number][];
  timestamps: number[];
}

/** Props of `examples/drone/ControlPanel.vue`. */
export interface DroneControlPanelProps {
  isPlaying: boolean;
  speed: number;
  progress: number;
  hasFlightPath: boolean;
}

/** Events of `examples/drone/ControlPanel.vue`. */
export interface DroneControlPanelEmits {
  play: [];
  pause: [];
  reset: [];
  setSpeed: [speed: number];
  uploadFile: [file: File];
}

/** Props of `examples/drone/FlightStats.vue`. */
export interface DroneFlightStatsProps {
  stats: DroneFlightStats;
}

/** Props of `examples/drone/Layers.vue`. */
export interface DroneLayersProps {
  tripData: DroneTrip[];
  currentTime: number;
  dronePosition: DronePosition | null;
  mapBearing: number;
}

/** Props of `examples/drone/MapContainer.vue`. */
export interface DroneMapContainerProps {
  tripData: DroneTrip[];
  currentTime: number;
  dronePosition: DronePosition | null;
  isLoading: boolean;
  error: string | null;
  isPlaying: boolean;
}
/** Props of `examples/drone/Playback.vue`. */
export interface DronePlaybackProps {
  hasFlightPath: boolean;
  progress: number;
  isPlaying: boolean;
  speed: number;
}

/** Events of `examples/drone/Playback.vue`. */
export interface DronePlaybackEmits {
  reset: [];
  play: [];
  pause: [];
  setSpeed: [speed: number];
}
