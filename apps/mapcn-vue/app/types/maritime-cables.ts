export type RiskLevel = 'low' | 'medium' | 'high';

export interface CableSegment {
  id: string;
  cableId: string;
  path: [number, number][];
  riskScore: number;
}

export interface Cable {
  id: string;
  name: string;
  color: [number, number, number];
  path: [number, number][];
  capacityTbps: number;
  riskScore: number;
  landingPoints: string[];
}

export interface LandingPoint {
  id: string;
  name: string;
  position: [number, number];
  country: string;
}

export interface EezZone {
  id: string;
  name: string;
  polygon: [number, number][];
}

export interface CableStats {
  totalCables: number;
  totalLandingPoints: number;
  highRiskSegments: number;
  totalCapacityTbps: number;
}

/** Props of `examples/cables/MapContainer.vue`. */
export interface CablesMapContainerProps {
  filteredSegments: CableSegment[];
  landingPoints: LandingPoint[];
  eezZones: EezZone[];
  showEez: boolean;
}

/** Props of `examples/cables/Layers.vue`. */
export interface CablesLayersProps {
  filteredSegments: CableSegment[];
  landingPoints: LandingPoint[];
  eezZones: EezZone[];
  showEez: boolean;
}

/** Props of `examples/cables/ControlPanel.vue`. */
export interface CablesControlPanelProps {
  cables: Cable[];
  selectedCableId: string | null;
  showEez: boolean;
  stats: CableStats;
}

/** Events of `examples/cables/ControlPanel.vue`. */
export interface CablesControlPanelEmits {
  selectCable: [id: string | null];
  toggleEez: [];
}
/** Props of `examples/cables/CableList.vue`. */
export interface CablesCableListProps {
  cables: Cable[];
  selectedCableId: string | null;
}

/** Events of `examples/cables/CableList.vue`. */
export interface CablesCableListEmits {
  selectCable: [id: string | null];
}

/** Props of `examples/cables/InfraStats.vue`. */
export interface CablesInfraStatsProps {
  stats: CableStats;
}
