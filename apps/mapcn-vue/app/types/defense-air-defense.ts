export type RadarTier = 'shorad' | 'mrsam' | 'lrsam';
export type AltitudeLayer = 'low' | 'mid' | 'high';

export interface RadarSite {
  id: string;
  label: string;
  position: [number, number];
  tier: RadarTier;
  range: number; // km
  color: [number, number, number];
}

export interface RadarTierConfig {
  tier: RadarTier;
  label: string;
  icon: string;
  range: number; // km
  color: [number, number, number];
  altitudes: AltitudeLayer[];
}

export interface CoveragePolygon {
  siteId: string;
  tier: RadarTier;
  polygon: [number, number][];
  color: [number, number, number, number];
}

export interface SweepLineDatum {
  siteId: string;
  sourcePosition: [number, number];
  targetPosition: [number, number];
  color: [number, number, number, number];
}

export interface SiteDatum {
  lng: number;
  lat: number;
  siteId: string;
  color: [number, number, number];
  tier: RadarTier;
}

export interface SiteLabelDatum {
  position: [number, number];
  text: string;
}

export interface AirDefenseStats {
  totalSites: number;
  activeTiers: number;
  coverageAreaKm2: number;
  gapCount: number;
}

/** Props of `examples/air-defense/MapContainer.vue`. */
export interface AirDefenseMapContainerProps {
  coveragePolygons: CoveragePolygon[];
  sweepLines: SweepLineDatum[];
  siteData: SiteDatum[];
  labelData: SiteLabelDatum[];
  sweepAngle: number;
}

/** Props of `examples/air-defense/Layers.vue`. */
export interface AirDefenseLayersProps {
  coveragePolygons: CoveragePolygon[];
  sweepLines: SweepLineDatum[];
  siteData: SiteDatum[];
  labelData: SiteLabelDatum[];
  sweepAngle: number;
}

/** Props of `examples/air-defense/ControlPanel.vue`. */
export interface AirDefenseControlPanelProps {
  activeAltitude: AltitudeLayer | 'all';
  activeTiers: Set<RadarTier>;
  tierConfigs: RadarTierConfig[];
  stats: AirDefenseStats;
  sweepSpeed: number[];
}

/** Events of `examples/air-defense/ControlPanel.vue`. */
export interface AirDefenseControlPanelEmits {
  setAltitude: [altitude: AltitudeLayer | 'all'];
  toggleTier: [tier: RadarTier];
  'update:sweepSpeed': [speed: number[]];
}
/** Props of `examples/air-defense/RadarTiers.vue`. */
export interface AirDefenseRadarTiersProps {
  tierConfigs: RadarTierConfig[];
  activeTiers: Set<RadarTier>;
}

/** Events of `examples/air-defense/RadarTiers.vue`. */
export interface AirDefenseRadarTiersEmits {
  toggleTier: [tier: RadarTier];
}

/** Props of `examples/air-defense/Stats.vue`. */
export interface AirDefenseStatsProps {
  stats: AirDefenseStats;
}
