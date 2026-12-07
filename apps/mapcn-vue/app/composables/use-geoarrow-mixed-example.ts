import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { Table } from 'apache-arrow';
import { tableFromIPC } from 'apache-arrow';

const POINTS_URL = '/geoarrow/natural-earth_cities-clusters.arrows';
const LINES_URL = '/geoarrow/famous-routes.arrows';
const POLYGONS_URL = '/geoarrow/nyc-boroughs.arrows';

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'pts', label: 'Cities (MultiPoint)', color: '#48d1cc' },
  { value: 'lines', label: 'Routes (LineString)', color: '#ffd700' },
  { value: 'polys', label: 'NYC boroughs (MultiPolygon)', color: '#ff6b6b' },
];

const CODE_EXAMPLE = `<script setup lang="ts">
    import { VMap } from '@geoql/v-maplibre';
    import { VLayerDeckglGeoArrowScatterplot, VLayerDeckglGeoArrowPath, VLayerDeckglGeoArrowPolygon } from '@geoql/v-maplibre/deck.gl';
    import { tableFromIPC } from 'apache-arrow';

    const pointsTable = shallowRef(null);
    const linesTable = shallowRef(null);
    const polygonsTable = shallowRef(null);
  </script>

  <template>
    <VMap :options="mapOptions" class="size-full">
      <VLayerDeckglGeoArrowPolygon
        v-if="polygonsTable"
        :data="polygonsTable"
        :get-fill-color="[255, 107, 107, 180]"
      />
      <VLayerDeckglGeoArrowPath
        v-if="linesTable"
        :data="linesTable"
        :get-color="[255, 215, 0, 220]"
        :get-width="2"
        width-units="pixels"
      />
      <VLayerDeckglGeoArrowScatterplot
        v-if="pointsTable"
        :data="pointsTable"
        :get-fill-color="[72, 209, 204, 220]"
        :get-radius="10"
        radius-units="pixels"
      />
    </VMap>
  </template>`;

export function useGeoarrowMixedExample() {
  const pointsTable = shallowRef<Table | null>(null);
  const linesTable = shallowRef<Table | null>(null);
  const polygonsTable = shallowRef<Table | null>(null);
  const loading = ref(true);
  const error = ref<string | null>(null);

  const pointSize = ref<number[]>([10]);
  const lineWidth = ref<number[]>([3]);
  const polyOpacity = ref<number[]>([150]);

  onMounted(async () => {
    try {
      const [pRes, lRes, polyRes] = await Promise.all([
        fetch(POINTS_URL),
        fetch(LINES_URL),
        fetch(POLYGONS_URL),
      ]);
      const [pBuf, lBuf, polyBuf] = await Promise.all([
        pRes.ok
          ? pRes.arrayBuffer()
          : Promise.reject(new Error(`HTTP ${pRes.status}`)),
        lRes.ok
          ? lRes.arrayBuffer()
          : Promise.reject(new Error(`HTTP ${lRes.status}`)),
        polyRes.ok
          ? polyRes.arrayBuffer()
          : Promise.reject(new Error(`HTTP ${polyRes.status}`)),
      ]);
      const [pT, lT, polyT] = [
        tableFromIPC(new Uint8Array(pBuf)),
        tableFromIPC(new Uint8Array(lBuf)),
        tableFromIPC(new Uint8Array(polyBuf)),
      ];
      if (!pT.batches[0] || !lT.batches[0] || !polyT.batches[0]) {
        throw new Error('Missing record batches');
      }
      pointsTable.value = pT;
      linesTable.value = lT;
      polygonsTable.value = polyT;
    } catch (err) {
      error.value = err instanceof Error ? err.message : String(err);
    } finally {
      loading.value = false;
    }
  });

  const panelProps = computed(() => ({
    loading: loading.value,
    error: error.value,
    pointSize: pointSize.value,
    lineWidth: lineWidth.value,
    polyOpacity: polyOpacity.value,
  }));

  const panelHandlers = {
    'update:pointSize': (value: number[]) => {
      pointSize.value = value;
    },
    'update:lineWidth': (value: number[]) => {
      lineWidth.value = value;
    },
    'update:polyOpacity': (value: number[]) => {
      polyOpacity.value = value;
    },
  };

  return {
    pointsTable,
    linesTable,
    polygonsTable,
    pointSize,
    lineWidth,
    polyOpacity,
    legendItems: LEGEND_ITEMS,
    panelProps,
    panelHandlers,
    codeExample: CODE_EXAMPLE,
  };
}
