import type { Table } from 'apache-arrow';
import { tableFromIPC } from 'apache-arrow';

const GEOARROW_URL = '/geoarrow/city-trips.arrows';

// timestamps are in ms
const MAX_TIME = 6000;

const CODE_EXAMPLE = `<script setup lang="ts">
    import { VMap } from '@geoql/v-maplibre';
    import { VLayerDeckglGeoArrowTrips } from '@geoql/v-maplibre/deck.gl';
    import { tableFromIPC } from 'apache-arrow';

    const table = shallowRef(null);
    const currentTime = ref(0);
    onMounted(async () => {
      const url = '/geoarrow/city-trips.arrows';
      const buffer = await (await fetch(url)).arrayBuffer();
      table.value = tableFromIPC(new Uint8Array(buffer));
    });
  </script>

  <template>
    <VMap :options="mapOptions" class="size-full">
      <VLayerDeckglGeoArrowTrips
        v-if="table"
        :data="table"
        :get-timestamps="table.getChild('timestamps').data[0]"
        :current-time="currentTime"
        :trail-length="80"
        :get-color="[180, 220, 255, 255]"
        :get-width="3"
        width-units="pixels"
      />
    </VMap>
  </template>`;

export function useGeoarrowTriplinesExample() {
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

  // GeoArrow TripsLayer needs the timestamps column as an Arrow Data object
  const getTimestamps = computed(() => {
    if (!table.value) return null;
    return table.value.getChild('timestamps')?.data[0] ?? null;
  });

  return {
    table,
    loading,
    error,
    maxTime: MAX_TIME,
    getTimestamps,
    codeExample: CODE_EXAMPLE,
  };
}
