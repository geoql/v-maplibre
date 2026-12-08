import type { Map as MaplibreMap } from 'maplibre-gl';
import type { FeatureCollection, MultiPolygon, Point, Polygon } from 'geojson';
import type {
  CategoryLegendItem,
  GradientLegendItem,
  SizeLegendItem,
} from '@geoql/v-maplibre';
import type { LegendFilterChange, LegendTab } from '~/types/legend';

const TAB_TO_QUERY: Record<LegendTab, string> = {
  category: 'category',
  gradient: 'gradient',
  size: 'size',
};

const QUERY_TO_TAB: Record<string, LegendTab> = {
  category: 'category',
  gradient: 'gradient',
  size: 'size',
};

const TAB_LABELS: Record<LegendTab, string> = {
  category: 'Category',
  gradient: 'Gradient',
  size: 'Size',
};

const TABS: LegendTab[] = ['category', 'gradient', 'size'];

// ============ CATEGORY LEGEND DATA ============
const REGION_COLORS: Record<string, string> = {
  West: '#e41a1c',
  Southwest: '#377eb8',
  Midwest: '#4daf4a',
  Southeast: '#984ea3',
  Northeast: '#ff7f00',
};

const STATE_REGIONS: Record<string, string> = {
  Washington: 'West',
  Oregon: 'West',
  California: 'West',
  Nevada: 'West',
  Idaho: 'West',
  Montana: 'West',
  Wyoming: 'West',
  Colorado: 'West',
  Utah: 'West',
  Alaska: 'West',
  Hawaii: 'West',
  Arizona: 'Southwest',
  'New Mexico': 'Southwest',
  Texas: 'Southwest',
  Oklahoma: 'Southwest',
  'North Dakota': 'Midwest',
  'South Dakota': 'Midwest',
  Nebraska: 'Midwest',
  Kansas: 'Midwest',
  Minnesota: 'Midwest',
  Iowa: 'Midwest',
  Missouri: 'Midwest',
  Wisconsin: 'Midwest',
  Illinois: 'Midwest',
  Michigan: 'Midwest',
  Indiana: 'Midwest',
  Ohio: 'Midwest',
  Arkansas: 'Southeast',
  Louisiana: 'Southeast',
  Mississippi: 'Southeast',
  Alabama: 'Southeast',
  Tennessee: 'Southeast',
  Kentucky: 'Southeast',
  'West Virginia': 'Southeast',
  Virginia: 'Southeast',
  'North Carolina': 'Southeast',
  'South Carolina': 'Southeast',
  Georgia: 'Southeast',
  Florida: 'Southeast',
  Maine: 'Northeast',
  'New Hampshire': 'Northeast',
  Vermont: 'Northeast',
  Massachusetts: 'Northeast',
  'Rhode Island': 'Northeast',
  Connecticut: 'Northeast',
  'New York': 'Northeast',
  'New Jersey': 'Northeast',
  Pennsylvania: 'Northeast',
  Delaware: 'Northeast',
  Maryland: 'Northeast',
  'District of Columbia': 'Northeast',
};

// ============ GRADIENT LEGEND DATA ============
const GRADIENT_LEGEND_ITEM: GradientLegendItem = {
  min: 0,
  max: 500,
  colors: ['#ffffcc', '#a1dab4', '#41b6c4', '#2c7fb8', '#253494'],
  stops: [0, 100, 200, 350, 500],
  minLabel: '0',
  maxLabel: '500+ /mi²',
};

// ============ SIZE LEGEND DATA ============
const CITY_FEATURES = [
  {
    type: 'Feature' as const,
    geometry: { type: 'Point' as const, coordinates: [-73.935242, 40.73061] },
    properties: { name: 'New York', population: 8336817, popClass: 'large' },
  },
  {
    type: 'Feature' as const,
    geometry: { type: 'Point' as const, coordinates: [-118.243683, 34.052235] },
    properties: { name: 'Los Angeles', population: 3979576, popClass: 'large' },
  },
  {
    type: 'Feature' as const,
    geometry: { type: 'Point' as const, coordinates: [-87.629799, 41.878113] },
    properties: { name: 'Chicago', population: 2693976, popClass: 'large' },
  },
  {
    type: 'Feature' as const,
    geometry: { type: 'Point' as const, coordinates: [-95.358421, 29.749907] },
    properties: { name: 'Houston', population: 2320268, popClass: 'medium' },
  },
  {
    type: 'Feature' as const,
    geometry: { type: 'Point' as const, coordinates: [-112.074036, 33.448376] },
    properties: { name: 'Phoenix', population: 1680992, popClass: 'medium' },
  },
  {
    type: 'Feature' as const,
    geometry: { type: 'Point' as const, coordinates: [-75.165222, 39.952583] },
    properties: {
      name: 'Philadelphia',
      population: 1584064,
      popClass: 'medium',
    },
  },
  {
    type: 'Feature' as const,
    geometry: { type: 'Point' as const, coordinates: [-98.493629, 29.424122] },
    properties: {
      name: 'San Antonio',
      population: 1547253,
      popClass: 'medium',
    },
  },
  {
    type: 'Feature' as const,
    geometry: { type: 'Point' as const, coordinates: [-117.161087, 32.715736] },
    properties: { name: 'San Diego', population: 1423851, popClass: 'small' },
  },
  {
    type: 'Feature' as const,
    geometry: { type: 'Point' as const, coordinates: [-96.796988, 32.776665] },
    properties: { name: 'Dallas', population: 1343573, popClass: 'small' },
  },
  {
    type: 'Feature' as const,
    geometry: { type: 'Point' as const, coordinates: [-121.886329, 37.338208] },
    properties: { name: 'San Jose', population: 1021795, popClass: 'small' },
  },
];

const SIZE_LEGEND_ITEMS: SizeLegendItem[] = [
  { value: 2500000, label: '> 2.5M', size: 20 },
  { value: 1500000, label: '1.5M - 2.5M', size: 14 },
  { value: 0, label: '< 1.5M', size: 8 },
];

// ============ CODE EXAMPLES ============
const CATEGORY_CODE_EXAMPLE = `<script setup lang="ts">
                  import { VMap, VControlLegend, VLayerMaplibreGeojson } from '@geoql/v-maplibre';
                  import type { CategoryLegendItem } from '@geoql/v-maplibre';

                  const legendItems: CategoryLegendItem[] = [
                  { value: 'West', label: 'West', color: '#e41a1c', visible: true },
                  { value: 'Southwest', label: 'Southwest', color: '#377eb8', visible: true },
                  { value: 'Midwest', label: 'Midwest', color: '#4daf4a', visible: true },
                  { value: 'Southeast', label: 'Southeast', color: '#984ea3', visible: true },
                  { value: 'Northeast', label: 'Northeast', color: '#ff7f00', visible: true },
                  ];
                </script>

                <template>
                  <VMap :options="mapOptions">
                    <VLayerMaplibreGeojson
                      source-id="regions"
                      layer-id="regions-fill"
                      :source="{ type: 'geojson', data: statesGeoJson }"
                      :layer="{
                        id: 'regions-fill',
                        type: 'fill',
                        paint: {
                          'fill-color': [
                            'match', ['get', 'region'],
                            'West', '#e41a1c',
                            'Southwest', '#377eb8',
                            'Midwest', '#4daf4a',
                            'Southeast', '#984ea3',
                            'Northeast', '#ff7f00',
                            '#999999'
                          ],
                          'fill-opacity': 0.7
                        }
                      }"
                    />

                    <!-- Category Legend with click-to-filter -->
                    <VControlLegend
                      :layer-ids="['regions-fill']"
                      type="category"
                      :items="legendItems"
                      property="fill-color"
                      title="US Regions"
                      :interactive="true"
                      @filter-change="handleFilterChange"
                    />
                  </VMap>
                </template>`;
const GRADIENT_CODE_EXAMPLE = `<script setup lang="ts">
                  import { VMap, VControlLegend, VLayerMaplibreGeojson } from '@geoql/v-maplibre';
                  import type { GradientLegendItem } from '@geoql/v-maplibre';

                  const gradientLegend: GradientLegendItem = {
                  min: 0,
                  max: 500,
                  colors: ['#ffffcc', '#a1dab4', '#41b6c4', '#2c7fb8', '#253494'],
                  stops: [0, 100, 200, 350, 500],
                  minLabel: '0',
                  maxLabel: '500+ /mi²',
                  };
                </script>

                <template>
                  <VMap :options="mapOptions">
                    <VLayerMaplibreGeojson
                      source-id="density"
                      layer-id="density-fill"
                      :source="{ type: 'geojson', data: statesGeoJson }"
                      :layer="{
                        id: 'density-fill',
                        type: 'fill',
                        paint: {
                          'fill-color': [
                            'interpolate', ['linear'], ['get', 'density'],
                            0, '#ffffcc',
                            100, '#a1dab4',
                            200, '#41b6c4',
                            350, '#2c7fb8',
                            500, '#253494'
                          ],
                          'fill-opacity': 0.8
                        }
                      }"
                    />

                    <!-- Gradient Legend for continuous data -->
                    <VControlLegend
                      :layer-ids="['density-fill']"
                      type="gradient"
                      :items="[gradientLegend]"
                      title="Population Density"
                      :interactive="false"
                    />
                  </VMap>
                </template>`;
const SIZE_CODE_EXAMPLE = `<script setup lang="ts">
                  import { VMap, VControlLegend, VLayerMaplibreGeojson } from '@geoql/v-maplibre';
                  import type { SizeLegendItem } from '@geoql/v-maplibre';

                  const sizeLegendItems: SizeLegendItem[] = [
                  { value: 2500000, label: '> 2.5M', size: 20 },
                  { value: 1500000, label: '1.5M - 2.5M', size: 14 },
                  { value: 0, label: '< 1.5M', size: 8 },
                  ];
                </script>

                <template>
                  <VMap :options="mapOptions">
                    <VLayerMaplibreGeojson
                      source-id="cities"
                      layer-id="cities-circles"
                      :source="{ type: 'geojson', data: citiesGeoJson }"
                      :layer="{
                        id: 'cities-circles',
                        type: 'circle',
                        paint: {
                          'circle-radius': [
                            'match', ['get', 'popClass'],
                            'large', 20,
                            'medium', 14,
                            'small', 8,
                            6
                          ],
                          'circle-color': '#3b82f6',
                          'circle-stroke-color': '#ffffff',
                          'circle-stroke-width': 2
                        }
                      }"
                    />

                    <!-- Size Legend for proportional symbols -->
                    <VControlLegend
                      :layer-ids="['cities-circles']"
                      type="size"
                      :items="sizeLegendItems"
                      title="City Population"
                      :interactive="false"
                    />
                  </VMap>
                </template>`;

export function useLegendExample() {
  const route = useRoute();
  const router = useRouter();
  const { mapStyle } = useMapStyle();
  const mapId = useId();
  const mapRef = shallowRef<MaplibreMap | null>(null);

  function getInitialTab(): LegendTab {
    const tabQuery = route.query.tab as string;
    return QUERY_TO_TAB[tabQuery] || 'category';
  }

  const activeTab = ref<LegendTab>(getInitialTab());

  function setActiveTab(tab: LegendTab): void {
    activeTab.value = tab;
    router.replace({ query: { tab: TAB_TO_QUERY[tab] } });
  }

  function isTabActive(tab: LegendTab): boolean {
    return activeTab.value === tab;
  }

  const mapOptions = computed(() => ({
    container: `legend-map-${mapId}-${activeTab.value}`,
    style: mapStyle.value,
    center: [-96, 37.8] as [number, number],
    zoom: 3.5,
  }));

  const statesGeoJson = ref<FeatureCollection<Polygon | MultiPolygon> | null>(
    null,
  );
  const isLoading = ref(true);

  const categoryLegendItems = computed((): CategoryLegendItem[] => {
    return Object.entries(REGION_COLORS).map(([region, color]) => ({
      value: region,
      label: region,
      color,
      visible: true,
    }));
  });

  // ============ GRADIENT LEGEND DATA ============
  const statesWithDensity = computed(() => {
    if (!statesGeoJson.value) return null;
    return {
      type: 'FeatureCollection' as const,
      features: statesGeoJson.value.features.map((feature) => ({
        ...feature,
        properties: {
          ...feature.properties,
          // Use existing density if available, otherwise calculate mock density
          density: feature.properties?.density || Math.random() * 500,
        },
      })),
    };
  });

  const citiesGeoJson = computed((): FeatureCollection<Point> => ({
    type: 'FeatureCollection',
    features: CITY_FEATURES,
  }));

  // ============ FETCH DATA ============
  async function fetchStatesData(): Promise<void> {
    try {
      isLoading.value = true;
      const response = await fetch(
        'https://raw.githubusercontent.com/PublicaMundi/MappingAPI/master/data/geojson/us-states.json',
      );
      if (!response.ok) throw new Error(`Failed to fetch: ${response.status}`);
      const data = (await response.json()) as FeatureCollection<
        Polygon | MultiPolygon
      >;

      statesGeoJson.value = {
        type: 'FeatureCollection',
        features: data.features.map((feature) => {
          const stateName = feature.properties?.name as string;
          const region = STATE_REGIONS[stateName] || 'Other';
          return {
            ...feature,
            properties: {
              ...feature.properties,
              region,
              fillColor: REGION_COLORS[region] || '#999999',
            },
          };
        }),
      };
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

  function handleFilterChange(data: LegendFilterChange): void {
    console.log('Filter changed:', data);
  }

  const codeExample = computed(() => {
    switch (activeTab.value) {
      case 'gradient':
        return GRADIENT_CODE_EXAMPLE;
      case 'size':
        return SIZE_CODE_EXAMPLE;
      default:
        return CATEGORY_CODE_EXAMPLE;
    }
  });

  const tabProps = computed(() => ({
    tabs: TABS,
    tabLabels: TAB_LABELS,
    activeTab: activeTab.value,
  }));

  const tabHandlers = {
    select: setActiveTab,
  };

  const categoryProps = computed(() => {
    const states = statesGeoJson.value;
    if (!isTabActive('category') || !states) return null;
    return {
      mapOptions: mapOptions.value,
      mapKey: mapStyle.value,
      statesGeoJson: states,
      categoryLegendItems: categoryLegendItems.value,
    };
  });

  const categoryHandlers = {
    loaded: handleMapLoad,
    filterChange: handleFilterChange,
  };

  const gradientProps = computed(() => {
    const density = statesWithDensity.value;
    if (!isTabActive('gradient') || !density) return null;
    return {
      mapOptions: mapOptions.value,
      mapKey: mapStyle.value,
      statesWithDensity: density,
      gradientLegendItem: GRADIENT_LEGEND_ITEM,
    };
  });

  const gradientHandlers = {
    loaded: handleMapLoad,
  };

  const sizeProps = computed(() => {
    if (!isTabActive('size')) return null;
    return {
      mapOptions: mapOptions.value,
      mapKey: mapStyle.value,
      citiesGeoJson: citiesGeoJson.value,
      sizeLegendItems: SIZE_LEGEND_ITEMS,
    };
  });

  const sizeHandlers = {
    loaded: handleMapLoad,
  };

  return {
    isLoading,
    isTabActive,
    tabProps,
    tabHandlers,
    categoryProps,
    categoryHandlers,
    gradientProps,
    gradientHandlers,
    sizeProps,
    sizeHandlers,
    codeExample,
  };
}
