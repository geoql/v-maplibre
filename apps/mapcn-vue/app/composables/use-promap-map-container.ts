import type { LngLatLike, Map as MaplibreMap } from 'maplibre-gl';
import type { PickingInfo } from '@deck.gl/core';
import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type {
  PromapMapContainerEmit,
  PromapMapContainerProps,
  ZipRenderPoint,
} from '~/types/promap';
import { boundsToViewport } from '~/types/promap';

/** Map instance, legend, layers and events of `examples/promap/MapContainer.vue`. */
export function usePromapMapContainer(
  props: PromapMapContainerProps,
  emit: PromapMapContainerEmit,
) {
  const mapId = useId();
  const mapRef = shallowRef<MaplibreMap | null>(null);

  const mapOptions = computed(() => ({
    container: `promap-${mapId}`,
    style: props.mapStyle,
    center: [-98.5, 39.8] as [number, number],
    zoom: 3.8,
    minZoom: 2,
    maxZoom: 16,
  }));

  // MapLibre's LngLatLike wants a mutable tuple; ZIP coordinates are readonly.
  const hoveredLngLat = computed<LngLatLike | null>(() => {
    const coords = props.hoveredZip?.coordinates;
    return coords ? [coords[0], coords[1]] : null;
  });

  const legendTitle = computed(() => {
    const base = props.viewMode === 'levels' ? 'Median Price' : 'YoY Change';
    return props.localView ? `${base} (local)` : base;
  });

  const legendItems = computed((): CategoryLegendItem[] =>
    props.legendBuckets.map((bucket, i) => ({
      value: i,
      label: bucket.label,
      color: `rgb(${bucket.color[0]}, ${bucket.color[1]}, ${bucket.color[2]})`,
      visible: true,
    })),
  );

  function getPosition(d: unknown): readonly [number, number] {
    return (d as ZipRenderPoint).coordinates;
  }

  function getRadius(d: unknown): number {
    return (d as ZipRenderPoint).radius;
  }

  function getFillColor(d: unknown): [number, number, number, number] {
    return (d as ZipRenderPoint).fillColor;
  }

  /** Fly to coordinates (used by search) */
  function flyTo(coords: readonly [number, number], zoom = 10): void {
    mapRef.value?.flyTo({
      center: [coords[0], coords[1]],
      zoom,
      duration: 1500,
    });
  }

  function handleMapLoad(map: MaplibreMap): void {
    mapRef.value = map;
    emit('map-load', map);

    // Emit initial viewport
    emit('viewport-change', boundsToViewport(map.getBounds()));

    // Track viewport changes
    map.on('moveend', () => {
      emit('viewport-change', boundsToViewport(map.getBounds()));
    });
  }

  function handleHover(info: PickingInfo): void {
    if (info.object) {
      emit('hover-zip', (info.object as ZipRenderPoint).data);
    } else {
      emit('hover-zip', null);
    }
  }

  return {
    mapOptions,
    hoveredLngLat,
    legendTitle,
    legendItems,
    getPosition,
    getRadius,
    getFillColor,
    flyTo,
    handleMapLoad,
    handleHover,
  };
}
