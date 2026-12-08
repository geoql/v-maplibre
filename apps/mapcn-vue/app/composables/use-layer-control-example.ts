import type { Map as MaplibreMap } from 'maplibre-gl';
import type {
  LayerControlGroupConfigItem,
  LayerControlScatterDatum,
  LayerControlTab,
} from '~/types/layer-control';

const TABS: LayerControlTab[] = ['maplibre', 'deckgl', 'group'];

const TAB_TO_QUERY: Record<LayerControlTab, string> = {
  maplibre: 'maplibre',
  deckgl: 'deckgl',
  group: 'group',
};

const QUERY_TO_TAB: Record<string, LayerControlTab> = {
  maplibre: 'maplibre',
  deckgl: 'deckgl',
  group: 'group',
};

const TAB_LABELS: Record<LayerControlTab, string> = {
  maplibre: 'MapLibre',
  deckgl: 'deck.gl',
  group: 'Group',
};

const SCATTER_DATA: LayerControlScatterDatum[] = [
  { coordinates: [-122.4, 37.8], size: 50000 },
  { coordinates: [-118.2, 34.0], size: 80000 },
  { coordinates: [-73.9, 40.7], size: 100000 },
  { coordinates: [-87.6, 41.8], size: 60000 },
  { coordinates: [-95.3, 29.7], size: 70000 },
  { coordinates: [-112.0, 33.4], size: 45000 },
  { coordinates: [-75.1, 39.9], size: 55000 },
  { coordinates: [-117.1, 32.7], size: 40000 },
  { coordinates: [-97.7, 30.2], size: 50000 },
  { coordinates: [-121.8, 37.3], size: 35000 },
];

const LAYER_GROUP_CONFIG: LayerControlGroupConfigItem[] = [
  {
    id: 'states-fill-group',
    title: 'US States',
    visible: true,
    opacity: 0.5,
  },
  {
    id: 'states-outline-group',
    title: 'State Borders',
    visible: true,
    opacity: 1,
  },
];

/** The code samples that the example page shows, one per tab. */
const MAPLIBRE_CODE_EXAMPLE = `<script setup lang="ts">
                import { VMap, VControlScale, VControlLayer, VLayerMaplibreGeojson } from '@geoql/v-maplibre';

                const statesGeoJson = ref(null);
                // ... fetch GeoJSON data
              </script>

              <template>
                <VMap :options="mapOptions">
                  <VControlScale position="bottom-left" />

                  <!-- Add the GeoJSON layer -->
                  <VLayerMaplibreGeojson
                    source-id="states"
                    layer-id="states-fill"
                    :source="{ type: 'geojson', data: statesGeoJson }"
                    :layer="{
                      id: 'states-fill',
                      type: 'fill',
                      source: 'states',
                      paint: { 'fill-color': '#627BC1', 'fill-opacity': 0.5 }
                    }"
                  />

                  <!-- Layer Control for visibility & opacity -->
                  <VControlLayer
                    layer-id="states-fill"
                    title="US States Layer"
                    position="bottom-right"
                    :visible="true"
                    :opacity="0.5"
                  />
                </VMap>
              </template>`;
const DECKGL_CODE_EXAMPLE = `<script setup lang="ts">
                import { VMap, VControlScale, VControlLayer } from '@geoql/v-maplibre';
                import { VLayerDeckglScatterplot } from '@geoql/v-maplibre/deck.gl';

                const scatterData = [
                { coordinates: [-122.4, 37.8], size: 50000 },
                { coordinates: [-118.2, 34.0], size: 80000 },
                // ... more points
                ];
              </script>

              <template>
                <VMap :options="mapOptions">
                  <VControlScale position="bottom-left" />

                  <!-- deck.gl Scatterplot layer -->
                  <VLayerDeckglScatterplot
                    id="scatter-layer"
                    :data="scatterData"
                    :get-position="(d) => d.coordinates"
                    :get-radius="(d) => d.size"
                    :get-fill-color="[255, 140, 0, 200]"
                    :radius-scale="1"
                    :radius-min-pixels="5"
                    :radius-max-pixels="100"
                  />

                  <!-- Layer Control for deck.gl layer -->
                  <VControlLayer
                    layer-id="scatter-layer"
                    title="Cities Layer"
                    position="bottom-right"
                    :visible="true"
                    :opacity="1"
                  />
                </VMap>
              </template>`;
const GROUP_CODE_EXAMPLE = `<script setup lang="ts">
                import { VMap, VControlScale, VControlLayerGroup, VLayerMaplibreGeojson } from '@geoql/v-maplibre';

                const statesGeoJson = ref(null);
                // ... fetch GeoJSON data

                const layerGroupConfig = [
                { id: 'states-fill', title: 'US States', visible: true, opacity: 0.5 },
                { id: 'states-outline', title: 'State Borders', visible: true, opacity: 1 },
                ];
              </script>

              <template>
                <VMap :options="mapOptions">
                  <VControlScale position="bottom-left" />

                  <!-- Add multiple layers -->
                  <VLayerMaplibreGeojson
                    source-id="states"
                    layer-id="states-fill"
                    :source="{ type: 'geojson', data: statesGeoJson }"
                    :layer="{
                      id: 'states-fill',
                      type: 'fill',
                      source: 'states',
                      paint: { 'fill-color': '#627BC1', 'fill-opacity': 0.5 }
                    }"
                  />
                  <VLayerMaplibreGeojson
                    source-id="states"
                    layer-id="states-outline"
                    :source="{ type: 'geojson', data: statesGeoJson }"
                    :layer="{
                      id: 'states-outline',
                      type: 'line',
                      source: 'states',
                      paint: { 'line-color': '#627BC1', 'line-width': 2 }
                    }"
                  />

                  <!-- Control multiple layers in one panel -->
                  <VControlLayerGroup
                    :layers="layerGroupConfig"
                    title="Map Layers"
                    position="bottom-right"
                    :collapsible="true"
                  />
                </VMap>
              </template>`;

export function useLayerControlExample() {
  const route = useRoute();
  const router = useRouter();
  const { mapStyle } = useMapStyle();
  const mapId = useId();
  const mapRef = shallowRef<MaplibreMap | null>(null);

  function getInitialTab(): LayerControlTab {
    const tabQuery = route.query.tab as string;
    return QUERY_TO_TAB[tabQuery] || 'maplibre';
  }

  const activeTab = ref<LayerControlTab>(getInitialTab());

  function setActiveTab(tab: LayerControlTab): void {
    activeTab.value = tab;
    router.replace({ query: { tab: TAB_TO_QUERY[tab] } });
  }

  function isTabActive(tab: LayerControlTab): boolean {
    return activeTab.value === tab;
  }

  const mapOptions = computed(() => ({
    container: `layer-control-map-${mapId}-${activeTab.value}`,
    style: mapStyle.value,
    center: [-96, 37.8] as [number, number],
    zoom: 3.5,
  }));

  const statesGeoJson = ref<GeoJSON.FeatureCollection | null>(null);
  const isLoading = ref(true);

  function getPosition(d: LayerControlScatterDatum) {
    return d.coordinates as [number, number];
  }

  function getRadius(d: LayerControlScatterDatum) {
    return d.size;
  }

  async function fetchStatesData(): Promise<void> {
    try {
      isLoading.value = true;
      const response = await fetch(
        'https://raw.githubusercontent.com/PublicaMundi/MappingAPI/master/data/geojson/us-states.json',
      );
      if (!response.ok) throw new Error(`Failed to fetch: ${response.status}`);
      statesGeoJson.value = await response.json();
    } finally {
      isLoading.value = false;
    }
  }

  onMounted(() => {
    fetchStatesData();
  });

  function handleMapLoad(map: MaplibreMap): void {
    mapRef.value = map;
  }

  const codeExample = computed(() =>
    isTabActive('maplibre')
      ? MAPLIBRE_CODE_EXAMPLE
      : isTabActive('deckgl')
        ? DECKGL_CODE_EXAMPLE
        : GROUP_CODE_EXAMPLE,
  );

  const tabProps = computed(() => ({
    tabs: TABS,
    tabLabels: TAB_LABELS,
    activeTab: activeTab.value,
  }));

  const tabHandlers = {
    select: setActiveTab,
  };

  const maplibreProps = computed(() => {
    const states = statesGeoJson.value;
    if (!isTabActive('maplibre') || !states) return null;
    return {
      mapOptions: mapOptions.value,
      mapKey: mapStyle.value,
      statesGeoJson: states,
    };
  });

  const maplibreHandlers = {
    loaded: handleMapLoad,
  };

  const deckglProps = computed(() => ({
    mapOptions: mapOptions.value,
    mapKey: mapStyle.value,
    scatterData: SCATTER_DATA,
    getPosition,
    getRadius,
  }));

  const deckglHandlers = {
    loaded: handleMapLoad,
  };

  const groupProps = computed(() => {
    const states = statesGeoJson.value;
    if (!isTabActive('group') || !states) return null;
    return {
      mapOptions: mapOptions.value,
      mapKey: mapStyle.value,
      statesGeoJson: states,
      layerGroupConfig: LAYER_GROUP_CONFIG,
    };
  });

  const groupHandlers = {
    loaded: handleMapLoad,
  };

  const featuresProps = computed(() => ({
    groupActive: isTabActive('group'),
  }));

  return {
    isLoading,
    isTabActive,
    tabProps,
    tabHandlers,
    maplibreProps,
    maplibreHandlers,
    deckglProps,
    deckglHandlers,
    groupProps,
    groupHandlers,
    featuresProps,
    codeExample,
  };
}
