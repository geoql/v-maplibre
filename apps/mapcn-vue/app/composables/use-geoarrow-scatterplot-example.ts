import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { Table } from 'apache-arrow';
import { tableFromIPC } from 'apache-arrow';

// MultiPoint cities file (struct<x, y>)
const GEOARROW_URL = '/geoarrow/natural-earth_cities-clusters.arrows';

// Single teal color for all points
const POINT_COLOR: [number, number, number, number] = [72, 209, 204, 220];

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'cluster', label: '5 global city clusters', color: '#48d1cc' },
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
      <VControlNavigation position="top-right" />
      <VLayerDeckglGeoArrowScatterplot
        v-if="table"
        :data="table"
        :get-fill-color="[72, 209, 204, 220]"
        :get-radius="30"
        radius-units="pixels"
      />
    </VMap>
  </template>`;

export function useGeoarrowScatterplotExample() {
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
