import {
  VControlAttribution,
  VControlFullscreen,
  VControlGeolocate,
  VControlNavigation,
  VControlScale,
  VControlLayer,
  VControlLayerGroup,
  VControlLegend,
  VControlTime,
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
export { VMapPanel, useMapPanel } from './panel';
export type {
  MapPanelState,
  MapPanelSide,
  MapPanelHandleListeners,
  UseMapPanelOptions,
  UseMapPanelReturn,
} from './panel';
export { useTimeSteps, timeStepLabel } from './controls';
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
  VControlTime,
};

export type {
  LayerControlOptions,
  LayerControlAdapter,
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
  TimeStep,
  TimeStepChange,
  TimeControlPosition,
  UseTimeStepsOptions,
  UseTimeStepsReturn,
} from './controls';

export default VMap;
