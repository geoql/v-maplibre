import type {
  ExpressionSpecification,
  FillLayerSpecification,
  LngLatLike,
  MapLayerMouseEvent,
  VectorSourceSpecification,
} from 'maplibre-gl';
import type { GradientLegendItem } from '@geoql/v-maplibre';
import type { HhiConfig, Level } from '~/types/hhi';

const EMPTY_LEVELS: Level[] = [];

// PMTiles URL from original HHI Map example
const PMTILES_URL =
  'https://pub-17d608be304c4976845ab692fc09de91.r2.dev/hhi_tracts.pmtiles';

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                import { VMap, VControlNavigation, VLayerMaplibreVector } from '@geoql/v-maplibre';

                const mapOptions = {
                  style: 'https://maps.guru/api/v1/styles/standard/light/style.json?key=...',
                  center: [-98.5, 39.8],
                  zoom: 3.5,
                };

                const source = { type: 'vector', url: 'pmtiles://https://example.com/hhi_tracts.pmtiles' };
                const layer = computed(() => ({
                  id: 'hhi-fill',
                  type: 'fill',
                  source: 'hhi-tracts',
                  'source-layer': 'tracts',
                  paint: { 'fill-color': buildFillColor(column.value), 'fill-opacity': 0.7 },
                }));
                </script>

                <template>
                  <VMap :options="mapOptions" :support-pmtiles="true">
                    <VControlNavigation position="top-right" />
                    <VLayerMaplibreVector
                      source-id="hhi-tracts"
                      layer-id="hhi-fill"
                      :source="source"
                      :layer="layer"
                      @mousemove="onTractHover"
                      @mouseleave="onTractLeave"
                    />
                  </VMap>
                </template>`;

export function useHhiMapExample() {
  // Use mapsGuru styles via useMapStyle composable
  const { mapStyle } = useMapStyle();
  const mapId = useId();

  // Hover popup state
  const popupVisible = ref(false);
  const popupLngLat = ref<LngLatLike>([0, 0]);
  const hoveredHhi = ref<number | null>(null);

  // Map options - center on US with initial zoom
  const mapOptions = computed(() => ({
    container: `hhi-map-${mapId}`,
    style: mapStyle.value,
    center: [-98.5, 39.8] as [number, number],
    zoom: 3.5,
  }));

  // HHI config data (from original example)
  const hhiConfig = computed<HhiConfig>(() => ({
    groupVars: [
      {
        label: 'Powertrain',
        code: 'pt',
        levels: [
          { label: 'Gasoline', code: 'cv' },
          { label: 'Flex Fuel (E85)', code: 'flex' },
          { label: 'Hybrid Electric (HEV)', code: 'hev' },
          { label: 'Plug-In Hybrid Electric (PHEV)', code: 'phev' },
          { label: 'Battery Electric (BEV)', code: 'bev' },
          { label: 'Diesel', code: 'dsl' },
          { label: 'Fuel Cell', code: 'fcev' },
        ],
      },
      {
        label: 'Vehicle Type',
        code: 'vt',
        levels: [
          { label: 'Car', code: 'car' },
          { label: 'CUV', code: 'cuv' },
          { label: 'SUV', code: 'suv' },
          { label: 'Pickup', code: 'pup' },
          { label: 'Minivan', code: 'van' },
        ],
        excludeHhi: 'vt',
      },
      {
        label: 'Price Bin',
        code: 'pb',
        levels: [
          { label: '$0-$10k', code: 'p0' },
          { label: '$10k-$20k', code: 'p10' },
          { label: '$20k-$30k', code: 'p20' },
          { label: '$30k-$40k', code: 'p30' },
          { label: '$40k-$50k', code: 'p40' },
          { label: '$50k-$60k', code: 'p50' },
          { label: '$60k-$70k', code: 'p60' },
          { label: '$70k+', code: 'p70' },
        ],
      },
    ],
    hhiVars: [
      { label: 'Make', code: 'mk' },
      { label: 'Vehicle Type', code: 'vt' },
      { label: 'Price Bin', code: 'pb' },
    ],
    years: [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
  }));

  // Legend gradient items matching the fill-color interpolation
  const legendItems: GradientLegendItem[] = [
    {
      min: 0,
      max: 1.0,
      minLabel: 'Low (0)',
      maxLabel: 'High (1.0)',
      colors: [
        '#2166ac',
        '#67a9cf',
        '#fddbc7',
        '#f46d43',
        '#d73027',
        '#a50026',
      ],
    },
  ];

  // Selected values
  const firstGroup = hhiConfig.value.groupVars[0];
  const selectedGroup = ref(firstGroup?.code ?? '');
  const selectedLevel = ref(firstGroup?.levels[0]?.code ?? '');
  const selectedHhi = ref(hhiConfig.value.hhiVars[0]?.code ?? '');
  // Slider expects an array: start on the latest year
  const selectedYear = ref(hhiConfig.value.years.slice(-1));

  // Computed current levels based on selected group
  const currentLevels = computed(() => {
    const group = hhiConfig.value.groupVars.find(
      (g) => g.code === selectedGroup.value,
    );
    return group?.levels || EMPTY_LEVELS;
  });

  // Computed current HHI vars (exclude self-referential)
  const currentHhiVars = computed(() => {
    const group = hhiConfig.value.groupVars.find(
      (g) => g.code === selectedGroup.value,
    );
    return hhiConfig.value.hhiVars.filter(
      (h) => !group?.excludeHhi || h.code !== group.excludeHhi,
    );
  });

  // Column name for the data
  const columnName = computed(
    () =>
      `${selectedGroup.value}_${selectedLevel.value}_${selectedHhi.value}_${selectedYear.value[0]}`,
  );

  // The fill colour for one data column.
  const buildFillColor = (col: string): ExpressionSpecification => [
    'case',
    ['has', col],
    [
      'interpolate',
      ['linear'],
      ['get', col],
      0,
      '#2166ac',
      0.1,
      '#67a9cf',
      0.15,
      '#fddbc7',
      0.25,
      '#f46d43',
      0.5,
      '#d73027',
      1.0,
      '#a50026',
    ],
    '#e0e0e0',
  ];

  const hhiSource: VectorSourceSpecification = {
    type: 'vector',
    url: `pmtiles://${PMTILES_URL}`,
  };

  // A new selection changes the paint; the layer component applies it.
  const hhiLayer = computed<FillLayerSpecification>(() => ({
    id: 'hhi-fill',
    type: 'fill',
    source: 'hhi-tracts',
    'source-layer': 'tracts',
    paint: {
      'fill-color': buildFillColor(columnName.value),
      'fill-opacity': 0.7,
    },
  }));

  const popupOptions = {
    closeButton: false,
    closeOnClick: false,
    offset: 12,
    className: 'hhi-hover-popup',
  };

  // Hover: show a popup with the HHI value.
  function onTractHover(event: MapLayerMouseEvent): void {
    const feature = event.features?.[0];
    if (!feature) return;
    const raw = feature.properties?.[columnName.value];
    const value =
      typeof raw === 'number' ? raw : Number.parseFloat(String(raw));
    if (Number.isNaN(value)) return;
    popupLngLat.value = [event.lngLat.lng, event.lngLat.lat];
    hoveredHhi.value = value;
    popupVisible.value = true;
  }

  function onTractLeave(): void {
    popupVisible.value = false;
    hoveredHhi.value = null;
  }

  // Reset level when group changes
  watch(selectedGroup, () => {
    const firstLevel = currentLevels.value[0];
    if (firstLevel) {
      selectedLevel.value = firstLevel.code;
    }
    // Reset HHI to first available
    const firstHhi = currentHhiVars.value[0];
    if (firstHhi) {
      selectedHhi.value = firstHhi.code;
    }
  });

  function setSelectedGroup(value: string): void {
    selectedGroup.value = value;
  }

  function setSelectedLevel(value: string): void {
    selectedLevel.value = value;
  }

  function setSelectedHhi(value: string): void {
    selectedHhi.value = value;
  }

  function setSelectedYear(value: number[]): void {
    selectedYear.value = value;
  }

  const mapProps = computed(() => ({
    mapOptions: mapOptions.value,
    mapKey: mapStyle.value,
    hhiSource,
    hhiLayer: hhiLayer.value,
    legendItems,
    popupVisible: popupVisible.value,
    hoveredHhi: hoveredHhi.value,
    popupLngLat: popupLngLat.value,
    popupOptions,
  }));

  const mapHandlers = {
    tractHover: onTractHover,
    tractLeave: onTractLeave,
  };

  const panelProps = computed(() => ({
    hhiConfig: hhiConfig.value,
    currentLevels: currentLevels.value,
    currentHhiVars: currentHhiVars.value,
    columnName: columnName.value,
    selectedGroup: selectedGroup.value,
    selectedLevel: selectedLevel.value,
    selectedHhi: selectedHhi.value,
    selectedYear: selectedYear.value,
  }));

  const panelHandlers = {
    'update:selectedGroup': setSelectedGroup,
    'update:selectedLevel': setSelectedLevel,
    'update:selectedHhi': setSelectedHhi,
    'update:selectedYear': setSelectedYear,
  };

  return {
    mapProps,
    mapHandlers,
    panelProps,
    panelHandlers,
    codeExample: CODE_EXAMPLE,
  };
}
