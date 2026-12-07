import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { Table } from 'apache-arrow';
import { tableFromIPC } from 'apache-arrow';

const GEOARROW_URL = '/geoarrow/natural-earth_cities-clusters.arrows';

const POINT_COLOR: [number, number, number, number] = [180, 220, 255, 255];

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'cities', label: '21 individual cities', color: '#b4dcff' },
];

const CODE_EXAMPLE = `<script setup lang="ts">
    import { VMap } from '@geoql/v-maplibre';
    import { VLayerDeckglGeoArrowScatterplot } from '@geoql/v-maplibre/deck.gl';
    import { tableFromIPC } from 'apache-arrow';

    const table = shallowRef(null);
    onMounted(async () => {
      const url = '/geoarrow/natural-earth_cities-clusters.arrows';
      const buffer = await (await fetch(url)).arrayBuffer();
      table.value = tableFromIPC(new Uint8Array(buffer));
    });
  </script>

  <template>
    <VMap :options="mapOptions" class="size-full">
      <VLayerDeckglGeoArrowScatterplot
        v-if="table"
        :data="table"
        :get-fill-color="[180, 220, 255, 255]"
        :get-radius="8"
        radius-units="pixels"
      />
    </VMap>
  </template>`;

export function useGeoarrowMultipointExample() {
  const table = shallowRef<Table | null>(null);
  const loading = ref(true);
  const error = ref<string | null>(null);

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
    pointColor: POINT_COLOR,
    legendItems: LEGEND_ITEMS,
    codeExample: CODE_EXAMPLE,
  };
}
