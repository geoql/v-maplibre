<script setup lang="ts">
  import {
    VControlLegend,
    VControlNavigation,
    VControlScale,
    VLayerMaplibreGeojson,
    VMap,
  } from '@geoql/v-maplibre';
  import type { CategoryLegendItem } from '@geoql/v-maplibre';
  import type {
    GeoJSONSourceSpecification,
    LayerSpecification,
    Map as MapLibreMap,
  } from 'maplibre-gl';
  import type {
    BuildingKind,
    GeoParquetRowGroup,
    GeoParquetView,
    LoadedRowGroup,
  } from '~/types/geoparquet';

  const props = defineProps<{
    rowGroups: GeoParquetRowGroup[];
    loaded: LoadedRowGroup[];
    /** `[lng, lat, zoom]` to fly to; a new array starts a new flight. */
    place: [number, number, number];
  }>();

  const emit = defineEmits<{ view: [view: GeoParquetView] }>();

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

  const KINDS: BuildingKind[] = ['home', 'apartments', 'work', 'other'];
  const legendItems: CategoryLegendItem[] = KINDS.map((kind) => ({
    value: kind,
    label: BUILDING_LABELS[kind],
    color: BUILDING_COLORS[kind],
  }));
</script>

<template>
  <ClientOnly>
    <VMap
      :key="mapStyle"
      :options="mapOptions"
      class="size-full"
      @loaded="onLoaded"
    >
      <VControlNavigation position="top-right" />
      <VControlScale position="bottom-left" />
      <VControlLegend
        :layer-ids="['geoparquet-groups-loaded']"
        position="bottom-right"
        type="category"
        title="Building use"
        :items="legendItems"
        :interactive="false"
      />
      <VLayerMaplibreGeojson
        source-id="geoparquet-groups"
        layer-id="geoparquet-groups-pending"
        :source="outlineSource"
        :layer="pendingOutline"
      />
      <VLayerMaplibreGeojson
        source-id="geoparquet-groups"
        layer-id="geoparquet-groups-loaded"
        :source="outlineSource"
        :layer="loadedOutline"
      />
      <!-- One source per row group: a group is added once and never rewritten. -->
      <VLayerMaplibreGeojson
        v-for="group in buildingSources"
        :key="group.index"
        :source-id="`geoparquet-buildings-${group.index}`"
        :layer-id="`geoparquet-buildings-${group.index}`"
        :source="group.source"
        :layer="buildingLayer"
        before="geoparquet-groups-pending"
      />
    </VMap>
    <template #fallback>
      <div class="size-full bg-muted/30" />
    </template>
  </ClientOnly>
</template>
