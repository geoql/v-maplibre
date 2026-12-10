import type { Component } from 'vue';
import { defineDeckLayer } from './_shared/define-deck-layer';

export const VLayerCog: Component = defineDeckLayer(() =>
  import('./cog').then((m) => m.VLayerCog),
);
export const VLayerMosaic: Component = defineDeckLayer(() =>
  import('./mosaic').then((m) => m.VLayerMosaic),
);
export type { MosaicSource, MosaicRenderMode, RenderModule } from './mosaic';
export const VLayerMultiCog: Component = defineDeckLayer(() =>
  import('./multi-cog').then((m) => m.VLayerMultiCog),
);
export type { MultiCogComposite } from './multi-cog';
export const VLayerZarr: Component = defineDeckLayer(() =>
  import('./zarr').then((m) => m.VLayerZarr),
);
