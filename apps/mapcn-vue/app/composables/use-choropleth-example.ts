import type { Map as MaplibreMap } from 'maplibre-gl';
import type { PickingInfo } from '@deck.gl/core';
import type { TableLegendItem } from '@geoql/v-maplibre';
import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import type {
  ChoroplethTabType,
  ColorThreshold,
  StateFeature,
  StateFeatureProperties,
} from '~/types/choropleth';
import { TAB_TO_QUERY, QUERY_TO_TAB } from '~/types/choropleth';

const TABS: ChoroplethTabType[] = ['maplibre', 'deckgl'];

const UNEMPLOYMENT_BY_STATE: Record<string, number> = {
  Alabama: 2.8,
  Alaska: 5.3,
  Arizona: 3.7,
  Arkansas: 3.5,
  California: 5.3,
  Colorado: 3.4,
  Connecticut: 4.2,
  Delaware: 4.4,
  Florida: 3.3,
  Georgia: 3.4,
  Hawaii: 3.0,
  Idaho: 3.1,
  Illinois: 4.8,
  Indiana: 3.4,
  Iowa: 2.9,
  Kansas: 2.9,
  Kentucky: 4.3,
  Louisiana: 4.0,
  Maine: 3.0,
  Maryland: 2.9,
  Massachusetts: 3.5,
  Michigan: 4.1,
  Minnesota: 3.0,
  Mississippi: 4.0,
  Missouri: 3.5,
  Montana: 2.8,
  Nebraska: 2.6,
  Nevada: 5.5,
  'New Hampshire': 2.6,
  'New Jersey': 4.8,
  'New Mexico': 4.1,
  'New York': 4.5,
  'North Carolina': 3.6,
  'North Dakota': 2.1,
  Ohio: 4.0,
  Oklahoma: 3.3,
  Oregon: 4.2,
  Pennsylvania: 4.0,
  'Rhode Island': 3.9,
  'South Carolina': 3.3,
  'South Dakota': 2.0,
  Tennessee: 3.5,
  Texas: 4.1,
  Utah: 2.9,
  Vermont: 2.3,
  Virginia: 3.0,
  Washington: 4.8,
  'West Virginia': 4.0,
  Wisconsin: 2.9,
  Wyoming: 3.5,
  'District of Columbia': 5.0,
  'Puerto Rico': 6.0,
};

const COLOR_SCALE: ColorThreshold[] = [
  { threshold: 0, color: '#f7fbff' },
  { threshold: 2, color: '#deebf7' },
  { threshold: 3, color: '#c6dbef' },
  { threshold: 4, color: '#9ecae1' },
  { threshold: 5, color: '#6baed6' },
  { threshold: 6, color: '#4292c6' },
  { threshold: 7, color: '#2171b5' },
  { threshold: 8, color: '#084594' },
];

function getColorForRate(rate: number): string {
  const match = COLOR_SCALE.findLast((step) => rate >= step.threshold);
  return (match ?? COLOR_SCALE[0])?.color ?? '#f7fbff';
}

function hexToRgba(hex: string, alpha = 200): [number, number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  const [, r, g, b] = result ?? [];
  if (r !== undefined && g !== undefined && b !== undefined) {
    return [
      Number.parseInt(r, 16),
      Number.parseInt(g, 16),
      Number.parseInt(b, 16),
      alpha,
    ];
  }
  return [247, 251, 255, alpha];
}

const MAPLIBRE_CODE_EXAMPLE = `<script setup lang="ts">
                import { VMap, VControlLegend, VLayerMaplibreGeojson } from '@geoql/v-maplibre';

                const statesGeoJson = ref(null);

                // Unemployment rates by state (2024 data)
                const unemploymentByState = {
                'California': 5.3,
                'Texas': 4.1,
                'New York': 4.5,
                // ... more states
                };

                // Blues color scale for choropleth
                const colorScale = [
                { threshold: 0, color: '#f7fbff' },
                { threshold: 2, color: '#deebf7' },
                { threshold: 4, color: '#9ecae1' },
                { threshold: 6, color: '#4292c6' },
                { threshold: 8, color: '#084594' },
                ];

                const legendItems = colorScale.map(item => ({
                value: item.threshold,
                label: item.threshold + '%+',
                color: item.color,
                }));

                function getColorForRate(rate) {
                for (let i = colorScale.length - 1; i >= 0; i--) {
                  if (rate >= colorScale[i].threshold) return colorScale[i].color;
                }
                return colorScale[0].color;
                }

                // Fetch real US states GeoJSON and merge with data
                async function fetchStatesData() {
                const response = await fetch(
                  'https://raw.githubusercontent.com/PublicaMundi/MappingAPI/master/data/geojson/us-states.json'
                );
                const data = await response.json();

                statesGeoJson.value = {
                  type: 'FeatureCollection',
                  features: data.features.map(feature => ({
                    ...feature,
                    properties: {
                      ...feature.properties,
                      rate: unemploymentByState[feature.properties.name] ?? 0,
                      fillColor: getColorForRate(unemploymentByState[feature.properties.name] ?? 0)
                    }
                  }))
                };
                }
              </script>

              <template>
                <VMap :options="mapOptions">
                  <VLayerMaplibreGeojson
                    source-id="states"
                    layer-id="states-fill"
                    :source="{ type: 'geojson', data: statesGeoJson }"
                    :layer="{
                      id: 'states-fill',
                      type: 'fill',
                      source: 'states',
                      paint: { 'fill-color': ['get', 'fillColor'], 'fill-opacity': 0.8 }
                    }"
                  />
                  <VControlLegend
                    :layer-ids="['states-fill']"
                    type="category"
                    :items="legendItems"
                    title="Unemployment Rate (%)"
                    position="bottom-left"
                  />
                </VMap>
              </template>`;
const DECKGL_CODE_EXAMPLE = `<script setup lang="ts">
                import { VMap, VControlLegend } from '@geoql/v-maplibre';
                import { VLayerDeckglGeojson } from '@geoql/v-maplibre/deck.gl';

                const statesGeoJson = ref(null);
                const hoveredState = ref(null);

                const colorScale = [
                { threshold: 0, color: '#f7fbff' },
                { threshold: 2, color: '#deebf7' },
                { threshold: 4, color: '#9ecae1' },
                { threshold: 6, color: '#4292c6' },
                { threshold: 8, color: '#084594' },
                ];

                const legendItems = colorScale.map(item => ({
                value: item.threshold,
                label: item.threshold + '%+',
                color: item.color,
                }));

                function hexToRgba(hex, alpha = 200) {
                const result = /^#?([a-f\\d]{2})([a-f\\d]{2})([a-f\\d]{2})$/i.exec(hex);
                return result ? [
                  parseInt(result[1], 16),
                  parseInt(result[2], 16),
                  parseInt(result[3], 16),
                  alpha,
                ] : [247, 251, 255, alpha];
                }

                function getFillColor(feature) {
                const rate = feature.properties.rate;
                const color = getColorForRate(rate);
                const isHovered = hoveredState.value?.name === feature.properties.name;
                return hexToRgba(color, isHovered ? 255 : 200);
                }

                function handleHover(info) {
                hoveredState.value = info.object?.properties ?? null;
                }
              </script>

              <template>
                <VMap :options="mapOptions">
                  <VLayerDeckglGeojson
                    id="states-choropleth"
                    :data="statesGeoJson"
                    :get-fill-color="getFillColor"
                    :get-line-color="[100, 100, 100, 255]"
                    :line-width-min-pixels="1"
                    :filled="true"
                    :stroked="true"
                    :pickable="true"
                    :auto-highlight="true"
                    :highlight-color="[255, 200, 0, 128]"
                    @hover="handleHover"
                  />
                  <VControlLegend
                    :layer-ids="['states-choropleth']"
                    type="category"
                    :items="legendItems"
                    title="Unemployment Rate (%)"
                    position="bottom-left"
                  />
                </VMap>
              </template>`;

export function useChoroplethExample() {
  const route = useRoute();
  const router = useRouter();
  const { mapStyle, colorMode } = useMapStyle();
  const mapId = useId();
  const mapRef = shallowRef<MaplibreMap | null>(null);

  function getInitialTab(): ChoroplethTabType {
    const tabQuery = route.query.tab as string;
    return QUERY_TO_TAB[tabQuery] || 'maplibre';
  }

  const activeTab = ref<ChoroplethTabType>(getInitialTab());

  function setActiveTab(tab: ChoroplethTabType): void {
    activeTab.value = tab;
    router.replace({ query: { tab: TAB_TO_QUERY[tab] } });
  }

  function isTabActive(tab: ChoroplethTabType): boolean {
    return activeTab.value === tab;
  }

  const isDark = computed(() => colorMode.value === 'dark');

  const mapOptions = computed(() => ({
    container: `choropleth-map-${mapId}-${activeTab.value}`,
    style: mapStyle.value,
    center: [-96, 37.8] as [number, number],
    zoom: 3.5,
  }));

  const statesGeoJson = ref<FeatureCollection<
    Polygon | MultiPolygon,
    StateFeatureProperties
  > | null>(null);
  const isLoading = ref(true);
  const error = ref<string | null>(null);

  async function fetchStatesData(): Promise<void> {
    try {
      isLoading.value = true;
      const response = await fetch(
        'https://raw.githubusercontent.com/PublicaMundi/MappingAPI/master/data/geojson/us-states.json',
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.status}`);
      }

      const data = (await response.json()) as FeatureCollection<
        Polygon | MultiPolygon
      >;

      statesGeoJson.value = {
        type: 'FeatureCollection',
        features: data.features.map((feature) => {
          const stateName = feature.properties?.name as string;
          const rate = UNEMPLOYMENT_BY_STATE[stateName] ?? 0;
          return {
            ...feature,
            properties: {
              name: stateName,
              rate,
              fillColor: getColorForRate(rate),
            },
          };
        }) as StateFeature[],
      };
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load data';
    } finally {
      isLoading.value = false;
    }
  }

  onMounted(() => {
    fetchStatesData();
  });

  const hoveredState = ref<StateFeatureProperties | null>(null);

  function handleMapLoad(map: MaplibreMap): void {
    mapRef.value = map;
  }

  function handleDeckHover(info: PickingInfo): void {
    if (info.object) {
      hoveredState.value = info.object.properties as StateFeatureProperties;
    } else {
      hoveredState.value = null;
    }
  }

  function getDeckFillColor(
    feature: GeoJSON.Feature,
  ): [number, number, number, number] {
    const props = feature.properties as StateFeatureProperties;
    const color = getColorForRate(props.rate);
    const isHovered = hoveredState.value?.name === props.name;
    return hexToRgba(color, isHovered ? 255 : 200);
  }

  // Table legend items — state names with unemployment rates
  const tableLegendItems = computed<TableLegendItem[]>(() =>
    Object.entries(UNEMPLOYMENT_BY_STATE).map(([state, rate]) => ({
      label: state,
      value: rate,
      formattedValue: `${rate.toFixed(1)}%`,
      color: getColorForRate(rate),
    })),
  );

  const codeExample = computed(() =>
    isTabActive('maplibre') ? MAPLIBRE_CODE_EXAMPLE : DECKGL_CODE_EXAMPLE,
  );

  const tabProps = computed(() => ({
    tabs: TABS,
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
      isDark: isDark.value,
      tableLegendItems: tableLegendItems.value,
    };
  });

  const maplibreHandlers = {
    loaded: handleMapLoad,
  };

  const deckglProps = computed(() => {
    const states = statesGeoJson.value;
    if (!states) return null;
    return {
      mapOptions: mapOptions.value,
      mapKey: mapStyle.value,
      statesGeoJson: states,
      isDark: isDark.value,
      tableLegendItems: tableLegendItems.value,
      getDeckFillColor,
    };
  });

  const deckglHandlers = {
    loaded: handleMapLoad,
    hover: handleDeckHover,
  };

  const hoverProps = computed(() => {
    const state = hoveredState.value;
    if (!state || !isTabActive('deckgl')) return null;
    return { state };
  });

  const loadStateProps = computed(() => ({
    isLoading: isLoading.value,
    error: error.value,
  }));

  return {
    tabProps,
    tabHandlers,
    maplibreProps,
    maplibreHandlers,
    deckglProps,
    deckglHandlers,
    hoverProps,
    loadStateProps,
    codeExample,
  };
}
