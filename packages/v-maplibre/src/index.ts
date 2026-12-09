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
  VLayerMaplibreCustom,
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
  PROJECTION_HYSTERESIS_ZOOM,
  projectionForZoom,
} from './utils/projection';
export type { ZoomProjectionType } from './utils/projection';
export { VMapPanel, useMapPanel } from './panel';
export type {
  MapPanelState,
  MapPanelSide,
  MapPanelHandleListeners,
  UseMapPanelOptions,
  UseMapPanelReturn,
} from './panel';
export { useTimeSteps, timeStepLabel } from './controls';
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
  VLayerMaplibreCustom,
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
  TimeStep,
  TimeStepChange,
  UseTimeStepsOptions,
  UseTimeStepsReturn,
} from './controls';

export default VMap;
