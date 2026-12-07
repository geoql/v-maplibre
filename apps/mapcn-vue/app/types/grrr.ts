/** API responses; defined once, next to the routes. */
export type { GrrrBasinsResponse, GrrrSeries } from '~~/server/types/grrr';

export interface GrrrBasin {
  /** The number in "subhybas_<id>". */
  id: number;
  /** Row in reanalysis/streamflow.zarr; the key for /api/grrr/<row>. */
  row: number;
  position: [number, number];
  /** Return-period discharge in m³/s. */
  rp2: number;
  rp5: number;
  rp20: number;
  rp100: number;
}

export type GrrrReturnPeriod = 'rp2' | 'rp5' | 'rp20' | 'rp100';

export interface GrrrAnnualPeak {
  year: number;
  /** Highest daily mean discharge of the year in m³/s. */
  peak: number;
  /** The largest return period the peak reached, or null. */
  reached: GrrrReturnPeriod | null;
}

export interface GrrrDailyValue {
  /** Day of the year, 0-based. */
  day: number;
  value: number;
}

/** Props of `examples/grrr/AnnualPeaksChart.vue`. */
export interface GrrrAnnualPeaksChartProps {
  basin: GrrrBasin;
  peaks: GrrrAnnualPeak[];
}

/** Props of `examples/grrr/BasinPanel.vue`. */
export interface GrrrBasinPanelProps {
  basin: GrrrBasin | null;
  record: GrrrAnnualPeak | null;
  peaks: GrrrAnnualPeak[];
  yearValues: GrrrDailyValue[];
  loading: boolean;
  error: string | null;
}

/** Props of `examples/grrr/BasinMap.vue`. */
export interface GrrrBasinMapProps {
  basins: GrrrBasin[];
  selected: GrrrBasin | null;
}

/** Events of `examples/grrr/BasinMap.vue`. */
export interface GrrrBasinMapEmits {
  select: [basin: GrrrBasin];
}

/** Props of `examples/grrr/LevelLine.vue`. */
export interface GrrrLevelLineProps {
  y: number;
  width: number;
  label: string;
}

/** Props of `examples/grrr/HydrographChart.vue`. */
export interface GrrrHydrographChartProps {
  basin: GrrrBasin;
  year: number;
  values: GrrrDailyValue[];
}

/** Props of `examples/grrr/BasinSummary.vue`. */
export interface GrrrBasinSummaryProps {
  basin: GrrrBasin;
  record: GrrrAnnualPeak | null;
}
