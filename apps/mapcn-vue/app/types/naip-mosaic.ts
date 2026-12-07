import type { MosaicRenderMode } from '@geoql/v-maplibre/geotiff';

/** Props of `examples/naip/Panel.vue`. */
export interface NaipMosaicPanelProps {
  loading: boolean;
  error: string | null;
  itemCount: number;
  renderMode: MosaicRenderMode;
  ndviRange: [number, number];
  showNdviSlider: boolean;
}

/** Events of `examples/naip/Panel.vue`. */
export interface NaipMosaicPanelEmits {
  'update:renderMode': [renderMode: MosaicRenderMode];
  'update:ndviRange': [ndviRange: [number, number]];
}

/** Props of `examples/naip/Description.vue`. */
export interface NaipMosaicDescriptionProps {
  loading: boolean;
  error: string | null;
  itemCount: number;
}
