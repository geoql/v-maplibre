import type { PickingInfo } from '@deck.gl/core';
import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type {
  FloodMarker,
  GoogleFloodMapEmit,
  GoogleFloodMapProps,
} from '~/types/flood';

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'EXTREME', label: 'Extreme', color: '#dc2626' },
  { value: 'SEVERE', label: 'Severe', color: '#f97316' },
  { value: 'ABOVE_NORMAL', label: 'Above Normal', color: '#eab308' },
  { value: 'NO_FLOODING', label: 'No Flooding', color: '#22c55e' },
  { value: 'UNKNOWN', label: 'Unknown', color: '#94a3b8' },
];

const POPUP_OPTIONS = {
  closeButton: true,
  closeOnClick: false,
  offset: 12,
  maxWidth: '260px',
  className: 'flood-gauge-popup',
};

/** Map options, layers and events of `examples/google-flood/FloodMap.vue`. */
export function useGoogleFloodMap(
  props: GoogleFloodMapProps,
  emit: GoogleFloodMapEmit,
) {
  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `google-flood-map-${mapId}`,
    style: mapStyle.value,
    center: props.center,
    zoom: props.zoom,
  }));

  const rawMarkers = computed(() => toRaw(props.markers));

  function getPosition(d: unknown): [number, number] {
    return (d as FloodMarker).coordinates;
  }

  function getFillColor(d: unknown): [number, number, number, number] {
    return props.getSeverityColor((d as FloodMarker).severity);
  }

  function getRadius(d: unknown): number {
    return props.getSeverityRadius((d as FloodMarker).severity);
  }

  function handleMapClick(evt: unknown): void {
    console.log('[FloodMap] VMap click (MapLibre):', evt);
  }

  function handleLayerClick(info: PickingInfo): void {
    console.log('[FloodMap] Scatterplot click:', {
      object: !!info.object,
      coordinate: info.coordinate,
      layer: info.layer?.id,
      index: info.index,
      picked: info.picked,
    });
    if (info.object) {
      emit('select-gauge', info.object as FloodMarker);
    }
  }

  function handleLayerHover(info: PickingInfo): void {
    if (info.object) {
      console.log(
        '[FloodMap] hover hit:',
        (info.object as FloodMarker).gaugeId,
      );
    }
  }

  function handlePopupClose(): void {
    emit('close-popup');
  }

  return {
    mapStyle,
    mapOptions,
    rawMarkers,
    legendItems: LEGEND_ITEMS,
    popupOptions: POPUP_OPTIONS,
    getPosition,
    getFillColor,
    getRadius,
    handleMapClick,
    handleLayerClick,
    handleLayerHover,
    handlePopupClose,
  };
}
