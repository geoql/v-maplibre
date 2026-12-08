import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type {
  GeoJSONSourceSpecification,
  LayerSpecification,
  Map as MapLibreMap,
} from 'maplibre-gl';
import type {
  BuildingKind,
  GeoParquetBuildingsMapProps,
  GeoParquetView,
} from '~/types/geoparquet';

/** Map options, outlines and layers of `examples/geoparquet/BuildingsMap.vue`. */
export function useGeoParquetBuildingsMap(
  props: GeoParquetBuildingsMapProps,
  emit: (event: 'view', view: GeoParquetView) => void,
) {
  const { mapStyle } = useMapStyle();
  const mapId = useId();
  const map = shallowRef<MapLibreMap | null>(null);

  // Not reactive to `place`: a later place change flies the live map instead.
  const [startLng, startLat, startZoom] = props.place;
  const startCenter: [number, number] = [startLng, startLat];
  const mapOptions = computed(() => ({
    container: `geoparquet-map-${mapId}`,
    style: mapStyle.value,
    center: startCenter,
    zoom: startZoom,
  }));

  const outlineSource = computed<GeoJSONSourceSpecification>(() => ({
    type: 'geojson',
    data: rowGroupOutlines(
      props.rowGroups,
      new Set(props.loaded.map((group) => group.index)),
    ),
  }));

  const pendingOutline: LayerSpecification = {
    id: 'geoparquet-groups-pending',
    type: 'line',
    source: 'geoparquet-groups',
    filter: ['!', ['get', 'loaded']],
    paint: {
      'line-color': 'rgb(140 150 170)',
      'line-width': 1,
      'line-dasharray': [3, 3],
    },
  };

  const loadedOutline: LayerSpecification = {
    id: 'geoparquet-groups-loaded',
    type: 'line',
    source: 'geoparquet-groups',
    filter: ['get', 'loaded'],
    paint: { 'line-color': 'rgb(94 160 255)', 'line-width': 1.5 },
  };

  const buildingLayer: LayerSpecification = {
    id: 'geoparquet-buildings',
    type: 'fill',
    source: 'geoparquet-buildings',
    paint: {
      'fill-color': [
        'match',
        ['get', 'kind'],
        'home',
        BUILDING_COLORS.home,
        'apartments',
        BUILDING_COLORS.apartments,
        'work',
        BUILDING_COLORS.work,
        BUILDING_COLORS.other,
      ],
      'fill-opacity': 0.85,
    },
  };

  const buildingSources = computed(() =>
    props.loaded.map((group) => {
      const source: GeoJSONSourceSpecification = {
        type: 'geojson',
        data: group.data,
      };
      return { index: group.index, source };
    }),
  );

  const kinds: BuildingKind[] = ['home', 'apartments', 'work', 'other'];
  const legendItems: CategoryLegendItem[] = kinds.map((kind) => ({
    value: kind,
    label: BUILDING_LABELS[kind],
    color: BUILDING_COLORS[kind],
  }));

  function reportView(instance: MapLibreMap): void {
    const bounds = instance.getBounds();
    emit('view', {
      bbox: [
        bounds.getWest(),
        bounds.getSouth(),
        bounds.getEast(),
        bounds.getNorth(),
      ],
      zoom: instance.getZoom(),
    });
  }

  function onLoaded(instance: MapLibreMap): void {
    map.value = instance;
    instance.on('moveend', () => reportView(instance));
    reportView(instance);
  }

  watch(
    () => props.place,
    ([lng, lat, zoom]) => {
      map.value?.flyTo({ center: [lng, lat], zoom, essential: true });
    },
  );

  return {
    mapStyle,
    mapOptions,
    outlineSource,
    pendingOutline,
    loadedOutline,
    buildingLayer,
    buildingSources,
    legendItems,
    onLoaded,
  };
}
