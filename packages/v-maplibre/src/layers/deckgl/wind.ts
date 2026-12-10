import type { Component } from 'vue';
import { defineDeckLayer } from './_shared/define-deck-layer';

export const VLayerWindParticle: Component = defineDeckLayer(() =>
  import('./wind-particle').then((m) => m.VLayerWindParticle),
);
export type {
  WindDataPoint,
  WindTextureResult,
  GenerateWindTextureOptions,
  ColorStop,
} from './wind-particle';
