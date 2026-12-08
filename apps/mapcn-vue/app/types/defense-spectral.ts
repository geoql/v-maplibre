export type SpectralBand = 'visual' | 'thermal' | 'nightvision';

export type Orientation = 'vertical' | 'horizontal';

export interface SpectralPair {
  id: string;
  label: string;
  before: SpectralBand;
  after: SpectralBand;
}

export interface RasterPaintConfig {
  'raster-hue-rotate'?: number;
  'raster-saturation'?: number;
  'raster-brightness-min'?: number;
  'raster-brightness-max'?: number;
  'raster-contrast'?: number;
  'raster-opacity'?: number;
}

/** Props of `examples/spectral/ControlPanel.vue`. */
export interface SpectralControlPanelProps {
  pairs: SpectralPair[];
  selectedPair: SpectralPair;
  orientation: Orientation;
}

/** Events of `examples/spectral/ControlPanel.vue`. */
export interface SpectralControlPanelEmits {
  'update:selectedPair': [pair: SpectralPair];
  'update:orientation': [orientation: Orientation];
}

/** Props of `examples/spectral/Demo.client.vue`. */
export interface SpectralDemoProps {
  orientation: Orientation;
  beforeStyle: string;
  afterStyle: string;
  beforeBand: SpectralBand;
  afterBand: SpectralBand;
}
/** Props of `examples/spectral/BandLegend.vue`. */
export interface SpectralBandLegendProps {
  selectedPair: SpectralPair;
}
