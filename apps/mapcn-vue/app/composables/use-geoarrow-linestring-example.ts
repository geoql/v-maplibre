import { tableFromIPC } from 'apache-arrow';
import type { Table } from 'apache-arrow';

const GEOARROW_URL = '/geoarrow/natural-earth_countries-bounds.arrows';

const CODE_EXAMPLE = `<script setup lang="ts">
    import { VMap } from '@geoql/v-maplibre';
    import { VLayerDeckglGeoArrowPath } from '@geoql/v-maplibre/deck.gl';
    import { tableFromIPC } from 'apache-arrow';

    const table = shallowRef(null);
    onMounted(async () => {
      const url = '/geoarrow/natural-earth_countries-bounds.arrows';
      const buffer = await (await fetch(url)).arrayBuffer();
      table.value = tableFromIPC(new Uint8Array(buffer));
    });
  </script>

  <template>
    <VMap :options="mapOptions" class="size-full">
      <VLayerDeckglGeoArrowPath
        v-if="table"
        :data="table"
        :width-scale="1"
        :get-color="[180, 180, 180, 200]"
      />
    </VMap>
  </template>`;

export function useGeoarrowLinestringExample() {
  const table = shallowRef<Table | null>(null);
  const loading = ref(true);
  const error = ref<string | null>(null);

  const widthScale = ref<number[]>([1]);
  const opacity = ref<number[]>([180]);

  function setWidthScale(value: number[]): void {
    widthScale.value = value;
  }

  function setOpacity(value: number[]): void {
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
    widthScale,
    opacity,
    setWidthScale,
    setOpacity,
    codeExample: CODE_EXAMPLE,
  };
}
