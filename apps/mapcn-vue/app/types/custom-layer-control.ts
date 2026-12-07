import type { CustomLayerInterface } from 'maplibre-gl';

/** A WebGL field drawn as a MapLibre custom layer, with an opacity handle. */
export interface FieldCustomLayer {
  layer: CustomLayerInterface;
  getOpacity: () => number;
  setOpacity: (opacity: number) => void;
}
