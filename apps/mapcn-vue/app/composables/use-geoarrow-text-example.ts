const GEOARROW_URL = '/geoarrow/city-labels.arrows';

const CODE_EXAMPLE = `<script setup lang="ts">
    import { VMap } from '@geoql/v-maplibre';
    import { VLayerDeckglGeoArrowText } from '@geoql/v-maplibre/deck.gl';
    import { tableFromIPC } from 'apache-arrow';

    const table = shallowRef(null);
    onMounted(async () => {
      const url = '/geoarrow/city-labels.arrows';
      const buffer = await (await fetch(url)).arrayBuffer();
      table.value = tableFromIPC(new Uint8Array(buffer));
    });
  </script>

  <template>
    <VMap :options="mapOptions" class="size-full">
      <VLayerDeckglGeoArrowText
        v-if="table"
        :data="table"
        :get-text="table.getChild('name').data[0]"
        :get-size="14"
        size-units="pixels"
        :get-color="[180, 220, 255, 255]"
      />
    </VMap>
  </template>`;

export function useGeoarrowTextExample() {
  const { table, loading, error } = useGeoarrowTable(GEOARROW_URL);

  const fontSize = ref<number[]>([14]);

  // GeoArrow Text expects getText as the Arrow Data of the string column
  const getText = computed(() => {
    if (!table.value) return null;
    return table.value.getChild('name')?.data[0] ?? null;
  });

  function setFontSize(value: number[]): void {
    fontSize.value = value;
  }

  return {
    table,
    loading,
    error,
    fontSize,
    getText,
    setFontSize,
    codeExample: CODE_EXAMPLE,
  };
}
