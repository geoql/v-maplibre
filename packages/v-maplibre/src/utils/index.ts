export { injectStrict } from './injects';
export { setLayoutProperties, setPaintProperties } from './layer-properties';
export type { PaintPropertyName } from './layer-properties';
export { removeLayerAndSource } from './layer-cleanup';
export { requirePeer } from './require-peer';
export { isStyleReady, waitForStyleReady } from './style-ready';
export {
  PROJECTION_HYSTERESIS_ZOOM,
  isProjectionExpression,
  projectionForZoom,
} from './projection';
export type { ZoomProjectionType } from './projection';
export { MapKey } from './symbols';
