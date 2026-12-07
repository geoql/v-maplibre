import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { Table } from 'apache-arrow';
import { tableFromIPC } from 'apache-arrow';

const GEOARROW_URL =
  'https://cdn.jsdelivr.net/gh/geoarrow/geoarrow-data@main/natural-earth/files/natural-earth_countries-geography.arrows';

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'land', label: 'Land polygon', color: 'rgb(100, 150, 220)' },
  { value: 'border', label: 'Country border', color: 'rgb(180, 220, 255)' },
];

const CODE_EXAMPLE = `<script setup lang="ts">
                    import { VMap } from '@geoql/v-maplibre';
                    import { VLayerDeckglGeoArrowPolygon } from '@geoql/v-maplibre/deck.gl';
                    import { tableFromIPC } from 'apache-arrow';
                    import type { RecordBatch } from 'apache-arrow';

  const table = shallowRef<Table | null>(null);

                    onMounted(async () => {
                      const url = 'https://cdn.jsdelivr.net/gh/geoarrow/geoarrow-data@main/natural-earth/files/natural-earth_countries-geography.arrows';
                      const buffer = await (await fetch(url)).arrayBuffer();
                      const table = tableFromIPC(new Uint8Array(buffer));
                      batch.value = table.batches[0];
                    });
                  </script>

                  <template>
                    <VMap :options="mapOptions" class="h-125 w-full">
                      <VControlNavigation position="top-right" />
                      <VLayerDeckglGeoArrowPolygon
                        v-if="batch"
                        id="geoarrow-countries"
                        :data="batch"
                        :get-fill-color="[100, 150, 220, 180]"
                        :get-line-color="[180, 220, 255, 255]"
                        :line-width-min-pixels="1"
                        stroked
                        filled
                        pickable
                      />
                    </VMap>
                  </template>`;

export function useGeoarrowExample() {
  const table = shallowRef<Table | null>(null);
  const loading = ref(true);
  const error = ref<string | null>(null);

  const extruded = ref(false);
  const elevationScale = ref<number[]>([50000]);
  const opacity = ref<number[]>([180]);

  onMounted(async () => {
    try {
      const response = await fetch(GEOARROW_URL);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} loading ${GEOARROW_URL}`);
      }
      const buffer = await response.arrayBuffer();
      const arrowTable = tableFromIPC(new Uint8Array(buffer));
      if (!arrowTable.batches[0]) {
        throw new Error('Arrow IPC file contains no record batches');
      }
      table.value = arrowTable;
    } catch (err) {
      error.value = err instanceof Error ? err.message : String(err);
    } finally {
      loading.value = false;
    }
  });

  const fillOpacity = computed<[number, number, number, number]>(() => [
    100,
    150,
    220,
    opacity.value[0] ?? 180,
  ]);

  const panelProps = computed(() => ({
    table: table.value,
    loading: loading.value,
    error: error.value,
    extruded: extruded.value,
    elevationScale: elevationScale.value,
    opacity: opacity.value,
  }));

  const panelHandlers = {
    'update:extruded': (value: boolean) => {
      extruded.value = value;
    },
    'update:elevationScale': (value: number[]) => {
      elevationScale.value = value;
    },
    'update:opacity': (value: number[]) => {
      opacity.value = value;
    },
  };

  return {
    table,
    legendItems: LEGEND_ITEMS,
    fillOpacity,
    panelProps,
    panelHandlers,
    codeExample: CODE_EXAMPLE,
  };
}
