import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { Map } from 'maplibre-gl';
import type { MosaicSource, MosaicRenderMode } from '@geoql/v-maplibre/geotiff';

// Colorado area bounding box for NAIP query
const STAC_BBOX: [number, number, number, number] = [
  -106.6059, 38.7455, -104.5917, 40.4223,
];

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'true-color', label: 'True Color (RGB)', color: '#4caf50' },
  { value: 'false-color', label: 'False Color (NIR)', color: '#e91e63' },
  { value: 'ndvi', label: 'NDVI Vegetation', color: '#8bc34a' },
];

const CODE_EXAMPLE = `<script setup lang="ts">
                  import { VMap } from '@geoql/v-maplibre';
                  import { VLayerMosaic, type MosaicSource, type MosaicRenderMode } from '@geoql/v-maplibre/geotiff';

                  const renderMode = ref<MosaicRenderMode>('trueColor');
                  const stacItems = ref<MosaicSource[]>([]);

                  // Fetch STAC items from Microsoft Planetary Computer
                  async function fetchSTACItems() {
                    const params = {
                      collections: 'naip',
                      bbox: '-106.6,38.7,-104.6,40.4',
                      datetime: '2023-01-01/2023-12-31',
                      limit: '1000',
                    };

                    const response = await fetch(
                      'https://planetarycomputer.microsoft.com/api/stac/v1/search?' +
                      new URLSearchParams(params)
                    );
                    const { features } = await response.json();
                    stacItems.value = features;
                  }

                  onMounted(fetchSTACItems);
                  </script>

                  <template>
                    <VMap :options="mapOptions">
                      <VLayerMosaic
                        id="naip-mosaic"
                        :sources="stacItems"
                        :render-mode="renderMode"
                      />
                    </VMap>
                  </template>`;

export function useNaipMosaicExample() {
  const { mapStyle } = useMapStyle();
  const mapId = useId();
  const mapInstance = shallowRef<Map | null>(null);
  const onMapLoaded = (map: Map) => {
    mapInstance.value = map;
  };

  const mapOptions = computed(() => ({
    container: `naip-mosaic-example-${mapId}`,
    style: mapStyle.value,
    center: [-104.9903, 39.7392] as [number, number],
    zoom: 10,
    maxBounds: [
      [STAC_BBOX[0] - 1, STAC_BBOX[1] - 1],
      [STAC_BBOX[2] + 1, STAC_BBOX[3] + 1],
    ] as [[number, number], [number, number]],
    minZoom: 4,
  }));

  const renderMode = ref<MosaicRenderMode>('trueColor');
  const ndviRange = ref<[number, number]>([-1, 1]);
  const showNdviSlider = computed(() => renderMode.value === 'ndvi');
  const loading = ref(true);
  const error = ref<string | null>(null);
  const stacItems = ref<MosaicSource[]>([]);

  // Fetch STAC items from Microsoft Planetary Computer
  async function fetchSTACItems() {
    try {
      loading.value = true;
      error.value = null;

      const params = {
        collections: 'naip',
        bbox: STAC_BBOX.join(','),
        filter: JSON.stringify({
          op: '=',
          args: [{ property: 'naip:state' }, 'co'],
        }),
        'filter-lang': 'cql2-json',
        datetime: '2023-01-01T00:00:00Z/2023-12-31T23:59:59Z',
        limit: '1000',
      };

      const queryString = new URLSearchParams(params).toString();
      const stacUrl = `https://planetarycomputer.microsoft.com/api/stac/v1/search?${queryString}`;

      const response = await fetch(stacUrl);
      if (!response.ok)
        throw new Error(`STAC API error: ${response.statusText}`);

      const data = await response.json();
      stacItems.value = data.features as MosaicSource[];

      if (stacItems.value.length === 0) {
        error.value = 'No STAC items found';
      }
    } catch (err) {
      console.error('Error fetching STAC items:', err);
      error.value = err instanceof Error ? err.message : 'Failed to load';
    } finally {
      loading.value = false;
    }
  }

  // Fetch STAC items on component mount
  onMounted(fetchSTACItems);

  function handleSourceLoad(source: MosaicSource) {
    console.log('Loaded COG:', source.assets.image.href);
  }

  function handleError(err: Error, source?: MosaicSource) {
    console.error('Mosaic error:', err, source);
  }

  function updateRenderMode(value: MosaicRenderMode) {
    renderMode.value = value;
  }

  function updateNdviRange(value: [number, number]) {
    ndviRange.value = value;
  }

  return {
    mapOptions,
    onMapLoaded,
    renderMode,
    ndviRange,
    showNdviSlider,
    loading,
    error,
    stacItems,
    legendItems: LEGEND_ITEMS,
    handleSourceLoad,
    handleError,
    updateRenderMode,
    updateNdviRange,
    codeExample: CODE_EXAMPLE,
  };
}
