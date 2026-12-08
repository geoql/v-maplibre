const GEOARROW_URL = '/geoarrow/famous-routes.arrows';

const CODE_EXAMPLE = `<script setup lang="ts">
    import { VMap } from '@geoql/v-maplibre';
    import { VLayerDeckglGeoArrowPath } from '@geoql/v-maplibre/deck.gl';
    import { tableFromIPC } from 'apache-arrow';

    const table = shallowRef(null);
    onMounted(async () => {
      const url = '/geoarrow/famous-routes.arrows';
      const buffer = await (await fetch(url)).arrayBuffer();
      table.value = tableFromIPC(new Uint8Array(buffer));
    });
  </script>

  <template>
    <VMap :options="mapOptions" class="size-full">
      <VLayerDeckglGeoArrowPath
        v-if="table"
        :data="table"
        :width-scale="10"
        :get-color="[72, 209, 204, 220]"
      />
    </VMap>
  </template>`;

export function useGeoarrowPathExample() {
  const { table, loading, error } = useGeoarrowTable(GEOARROW_URL);

  const widthScale = ref<number[]>([10]);
  const opacity = ref<number[]>([200]);

  function setWidthScale(value: number[]): void {
    widthScale.value = value;
  }

  function setOpacity(value: number[]): void {
    opacity.value = value;
  }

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
