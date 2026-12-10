import type { Component } from 'vue';
import { defineDeckLayer } from './_shared/define-deck-layer';

export const VLayerDeckgl: Component = defineDeckLayer(() =>
  import('./generic').then((m) => m.VLayerDeckgl),
);

export const VLayerDeckglScatterplot: Component = defineDeckLayer(() =>
  import('./scatterplot').then((m) => m.VLayerDeckglScatterplot),
);
export const VLayerDeckglArc: Component = defineDeckLayer(() =>
  import('./arc').then((m) => m.VLayerDeckglArc),
);
export const VLayerDeckglGeojson: Component = defineDeckLayer(() =>
  import('./geojson').then((m) => m.VLayerDeckglGeojson),
);
export const VLayerDeckglPath: Component = defineDeckLayer(() =>
  import('./path').then((m) => m.VLayerDeckglPath),
);
export const VLayerDeckglLine: Component = defineDeckLayer(() =>
  import('./line').then((m) => m.VLayerDeckglLine),
);
export const VLayerDeckglPolygon: Component = defineDeckLayer(() =>
  import('./polygon').then((m) => m.VLayerDeckglPolygon),
);
export const VLayerDeckglSolidPolygon: Component = defineDeckLayer(() =>
  import('./solid-polygon').then((m) => m.VLayerDeckglSolidPolygon),
);
export const VLayerDeckglIcon: Component = defineDeckLayer(() =>
  import('./icon').then((m) => m.VLayerDeckglIcon),
);
export const VLayerDeckglText: Component = defineDeckLayer(() =>
  import('./text').then((m) => m.VLayerDeckglText),
);
export const VLayerDeckglColumn: Component = defineDeckLayer(() =>
  import('./column').then((m) => m.VLayerDeckglColumn),
);
export const VLayerDeckglBitmap: Component = defineDeckLayer(() =>
  import('./bitmap').then((m) => m.VLayerDeckglBitmap),
);
export const VLayerDeckglGridCell: Component = defineDeckLayer(() =>
  import('./grid-cell').then((m) => m.VLayerDeckglGridCell),
);
export const VLayerDeckglPointCloud: Component = defineDeckLayer(() =>
  import('./point-cloud').then((m) => m.VLayerDeckglPointCloud),
);

export const VLayerDeckglHeatmap: Component = defineDeckLayer(() =>
  import('./heatmap').then((m) => m.VLayerDeckglHeatmap),
);
export const VLayerDeckglHexagon: Component = defineDeckLayer(() =>
  import('./hexagon').then((m) => m.VLayerDeckglHexagon),
);
export const VLayerDeckglGrid: Component = defineDeckLayer(() =>
  import('./grid').then((m) => m.VLayerDeckglGrid),
);
export const VLayerDeckglContour: Component = defineDeckLayer(() =>
  import('./contour').then((m) => m.VLayerDeckglContour),
);
export const VLayerDeckglScreenGrid: Component = defineDeckLayer(() =>
  import('./screen-grid').then((m) => m.VLayerDeckglScreenGrid),
);

export const VLayerDeckglTrips: Component = defineDeckLayer(() =>
  import('./trips').then((m) => m.VLayerDeckglTrips),
);
export const VLayerDeckglH3Hexagon: Component = defineDeckLayer(() =>
  import('./h3-hexagon').then((m) => m.VLayerDeckglH3Hexagon),
);
export const VLayerDeckglH3Cluster: Component = defineDeckLayer(() =>
  import('./h3-cluster').then((m) => m.VLayerDeckglH3Cluster),
);
export const VLayerDeckglMVT: Component = defineDeckLayer(() =>
  import('./mvt').then((m) => m.VLayerDeckglMVT),
);
export const VLayerDeckglTile: Component = defineDeckLayer(() =>
  import('./tile').then((m) => m.VLayerDeckglTile),
);
export const VLayerDeckglTile3D: Component = defineDeckLayer(() =>
  import('./tile-3d').then((m) => m.VLayerDeckglTile3D),
);
export const VLayerDeckglTerrain: Component = defineDeckLayer(() =>
  import('./terrain').then((m) => m.VLayerDeckglTerrain),
);
export const VLayerDeckglGreatCircle: Component = defineDeckLayer(() =>
  import('./great-circle').then((m) => m.VLayerDeckglGreatCircle),
);
export const VLayerDeckglS2: Component = defineDeckLayer(() =>
  import('./s2').then((m) => m.VLayerDeckglS2),
);
export const VLayerDeckglGeohash: Component = defineDeckLayer(() =>
  import('./geohash').then((m) => m.VLayerDeckglGeohash),
);
export const VLayerDeckglQuadkey: Component = defineDeckLayer(() =>
  import('./quadkey').then((m) => m.VLayerDeckglQuadkey),
);
export const VLayerDeckglWMS: Component = defineDeckLayer(() =>
  import('./wms').then((m) => m.VLayerDeckglWMS),
);

export const VLayerDeckglSimpleMesh: Component = defineDeckLayer(() =>
  import('./simple-mesh').then((m) => m.VLayerDeckglSimpleMesh),
);
export const VLayerDeckglScenegraph: Component = defineDeckLayer(() =>
  import('./scenegraph').then((m) => m.VLayerDeckglScenegraph),
);

export const VLayerDeckglGeoArrowScatterplot: Component = defineDeckLayer(() =>
  import('./geoarrow-scatterplot').then(
    (m) => m.VLayerDeckglGeoArrowScatterplot,
  ),
);
export const VLayerDeckglGeoArrowPath: Component = defineDeckLayer(() =>
  import('./geoarrow-path').then((m) => m.VLayerDeckglGeoArrowPath),
);
export const VLayerDeckglGeoArrowPolygon: Component = defineDeckLayer(() =>
  import('./geoarrow-polygon').then((m) => m.VLayerDeckglGeoArrowPolygon),
);
export const VLayerDeckglGeoArrowSolidPolygon: Component = defineDeckLayer(() =>
  import('./geoarrow-solid-polygon').then(
    (m) => m.VLayerDeckglGeoArrowSolidPolygon,
  ),
);
export const VLayerDeckglGeoArrowText: Component = defineDeckLayer(() =>
  import('./geoarrow-text').then((m) => m.VLayerDeckglGeoArrowText),
);
export const VLayerDeckglGeoArrowTrips: Component = defineDeckLayer(() =>
  import('./geoarrow-trips').then((m) => m.VLayerDeckglGeoArrowTrips),
);

export {
  useDeckOverlay,
  useDeckLayers,
  DeckOverlayKey,
  DeckLayersKey,
} from './_shared';
export * from './_shared/types';
