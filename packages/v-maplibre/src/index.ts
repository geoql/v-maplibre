import {
  VControlAttribution,
  VControlFullscreen,
  VControlGeolocate,
  VControlNavigation,
  VControlScale,
  VControlLayer,
  VControlLayerGroup,
  VControlLegend,
} from './controls';

import {
  VLayerMaplibreCanvas,
  VLayerMaplibreGeojson,
  VLayerMaplibreCluster,
  VLayerMaplibreHillshade,
  VLayerMaplibreImage,
  VLayerMaplibreRaster,
  VLayerMaplibreVector,
  VLayerMaplibreVideo,
  VLayerMaplibrePmtile,
  VLayerMaplibreRoute,
  VLayerMaplibreIsochrone,
  VSky,
  VTerrain,
} from './layers';

import VMap from './map/VMap.vue';
import VMarker from './markers/VMarker.vue';
import VPopup from './popups/VPopup.vue';

export { requirePeer } from './utils';
export {
  useLayerControl,
  provideLayerControl,
  LayerControlKey,
} from './controls';
export type { PaintPropertyName } from './utils';

export {
  VMap,
  VMarker,
  VPopup,
  VLayerMaplibreCanvas,
  VLayerMaplibreGeojson,
  VLayerMaplibreCluster,
  VLayerMaplibreHillshade,
  VLayerMaplibreImage,
  VLayerMaplibreRaster,
  VLayerMaplibreVector,
  VLayerMaplibreVideo,
  VLayerMaplibrePmtile,
  VLayerMaplibreRoute,
  VLayerMaplibreIsochrone,
  VSky,
  VTerrain,
  VControlAttribution,
  VControlFullscreen,
  VControlGeolocate,
  VControlNavigation,
  VControlScale,
  VControlLayer,
  VControlLayerGroup,
  VControlLegend,
};

export type {
  LayerControlOptions,
  LayerControlAdapter,
  ControlPlacement,
  LayerGroupConfig,
  LayerControl,
  LayerControlLayerState,
  LayerControlGroupState,
  LayerControlDeckRegistry,
  UseLayerControlOptions,
  LayerType,
  ControlPosition,
  LayerConfig,
  LegendType,
  CategoryLegendItem,
  GradientLegendItem,
  SizeLegendItem,
  TableLegendItem,
  LegendControlOptions,
  FilterState,
} from './controls';

export default VMap;
