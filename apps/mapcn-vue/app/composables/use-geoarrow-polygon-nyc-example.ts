import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { Table } from 'apache-arrow';
import { tableFromIPC } from 'apache-arrow';

const GEOARROW_URL = '/geoarrow/nyc-boroughs.arrows';

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'boroughs', label: 'NYC boroughs (3 polygons)', color: '#4ecdc4' },
];

const CODE_EXAMPLE = `<script setup lang="ts">
    import { VMap } from '@geoql/v-maplibre';
    import { VLayerDeckglGeoArrowPolygon } from '@geoql/v-maplibre/deck.gl';
    import { tableFromIPC } from 'apache-arrow';

    const table = shallowRef(null);
    onMounted(async () => {
      const url = '/geoarrow/nyc-boroughs.arrows';
      const buffer = await (await fetch(url)).arrayBuffer();
      table.value = tableFromIPC(new Uint8Array(buffer));
    });
  </script>

  <template>
    <VMap :options="mapOptions" class="size-full">
      <VLayerDeckglGeoArrowPolygon
        v-if="table"
        :data="table"
        :get-fill-color="[78, 205, 196, 180]"
      />
    </VMap>
  </template>`;

export function useGeoarrowPolygonNycExample() {
  const table = shallowRef<Table | null>(null);
  const loading = ref(true);
  const error = ref<string | null>(null);

  const extruded = ref(false);
  const elevationScale = ref<number[]>([5000]);
  const opacity = ref<number[]>([180]);

  const fillColor = computed<[number, number, number, number]>(() => [
    78,
    205,
    196,
    opacity.value[0] ?? 180,
  ]);

  function updateExtruded(value: boolean): void {
    extruded.value = value;
  }

  function updateElevationScale(value: number[]): void {
    elevationScale.value = value;
  }

  function updateOpacity(value: number[]): void {
    opacity.value = value;
  }

  onMounted(async () => {
    try {
      const response = await fetch(GEOARROW_URL);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const buffer = await response.arrayBuffer();
      const arrowTable = tableFromIPC(new Uint8Array(buffer));
      if (!arrowTable.batches[0]) throw new Error('No record batches');
      table.value = arrowTable;
    } catch (err) {
      error.value = err instanceof Error ? err.message : String(err);
    } finally {
      loading.value = false;
    }
  });

  return {
    table,
    loading,
    error,
    legendItems: LEGEND_ITEMS,
    extruded,
    elevationScale,
    opacity,
    fillColor,
    updateExtruded,
    updateElevationScale,
    updateOpacity,
    codeExample: CODE_EXAMPLE,
  };
}
