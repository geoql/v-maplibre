export type MilitaryUnitType = 'infantry' | 'armor' | 'patrol' | 'recon';
export type MissionPhase =
  | 'assembly'
  | 'advance'
  | 'engagement'
  | 'consolidation';

export interface BattlefieldUnit {
  id: string;
  callsign: string;
  type: MilitaryUnitType;
  color: [number, number, number];
  strength: number;
}

export interface BattlefieldPath {
  unitId: string;
  path: [number, number][];
  timestamps: number[];
}

export interface BattlefieldPosition {
  lng: number;
  lat: number;
  bearing: number;
  unitId: string;
}

/** BattlefieldPath with a terrain-elevation z on every vertex. */
export type ElevatedPath = Omit<BattlefieldPath, 'path'> & {
  path: [number, number, number][];
};

/** BattlefieldPosition with its terrain-elevation z (exaggerated metres). */
export type ElevatedPosition = BattlefieldPosition & { z: number };

export interface MissionPhaseInfo {
  phase: MissionPhase;
  label: string;
  timeRange: [number, number];
  description: string;
}

export interface BattlefieldStats {
  phase: MissionPhase;
  phaseLabel: string;
  phaseDescription: string;
  elapsedTime: number;
  activeUnits: number;
}

/** Props of `examples/battlefield/ControlPanel.vue`. */
export interface BattlefieldControlPanelProps {
  isPlaying: boolean;
  speed: number;
  progress: number;
  missionPhases: MissionPhaseInfo[];
  currentPhase: MissionPhaseInfo;
  units: BattlefieldUnit[];
  activeUnitTypes: Set<MilitaryUnitType>;
}

/** Events of `examples/battlefield/ControlPanel.vue`. */
export interface BattlefieldControlPanelEmits {
  play: [];
  pause: [];
  reset: [];
  setSpeed: [speed: number];
  seek: [pct: number];
  toggleUnit: [type: MilitaryUnitType];
}

/** Props of `examples/battlefield/MissionInfo.vue`. */
export interface BattlefieldMissionInfoProps {
  stats: BattlefieldStats;
}

/** Props of `examples/battlefield/Layers.vue`. */
export interface BattlefieldLayersProps {
  paths: ElevatedPath[];
  currentTime: number;
  positions: ElevatedPosition[];
  labelsVisible: boolean;
}

/** Props of `examples/battlefield/MapContainer.vue`. */
export interface BattlefieldMapContainerProps {
  paths: BattlefieldPath[];
  currentTime: number;
  positions: BattlefieldPosition[];
}

/** Props of `examples/battlefield/MissionTimeline.vue`. */
export interface BattlefieldMissionTimelineProps {
  missionPhases: MissionPhaseInfo[];
  currentPhase: MissionPhaseInfo;
  progress: number;
}

/** Events of `examples/battlefield/MissionTimeline.vue`. */
export interface BattlefieldMissionTimelineEmits {
  seek: [pct: number];
}

/** Props of `examples/battlefield/PlaybackControls.vue`. */
export interface BattlefieldPlaybackControlsProps {
  isPlaying: boolean;
  speed: number;
}

/** Events of `examples/battlefield/PlaybackControls.vue`. */
export interface BattlefieldPlaybackControlsEmits {
  play: [];
  pause: [];
  reset: [];
  setSpeed: [speed: number];
}

/** Props of `examples/battlefield/UnitFilters.vue`. */
export interface BattlefieldUnitFiltersProps {
  activeUnitTypes: Set<MilitaryUnitType>;
}

/** Events of `examples/battlefield/UnitFilters.vue`. */
export interface BattlefieldUnitFiltersEmits {
  toggleUnit: [type: MilitaryUnitType];
}
