import type { CategoryLegendItem } from '@geoql/v-maplibre';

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
  const { table, loading, error } = useGeoarrowTable(GEOARROW_URL);

  return {
    table,
    loading,
    error,
    pointColor: POINT_COLOR,
    legendItems: LEGEND_ITEMS,
    codeExample: CODE_EXAMPLE,
  };
}
