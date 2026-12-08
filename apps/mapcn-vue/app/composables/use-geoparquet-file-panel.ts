import type {
  GeoParquetCellState,
  GeoParquetFilePanelProps,
  GeoParquetPlace,
} from '~/types/geoparquet';

/** Each place sits in a different part of the file's spatial order. */
const PLACES: GeoParquetPlace[] = [
  { name: 'Newport', place: [-71.3128, 41.4901, 14.5] },
  { name: 'Providence', place: [-71.4128, 41.824, 14.5] },
  { name: 'Block Island', place: [-71.5773, 41.1721, 14] },
];

const CELL_CLASSES: Record<GeoParquetCellState, string> = {
  loaded: 'border-primary bg-primary text-primary-foreground',
  loading: 'animate-pulse border-primary/60 bg-primary/20 text-foreground',
  pending: 'border-dashed border-border text-muted-foreground',
};

/** Row-group cells and download stats of `examples/geoparquet/FilePanel.vue`. */
export function useGeoParquetFilePanel(props: GeoParquetFilePanelProps) {
  function cellState(index: number): GeoParquetCellState {
    if (props.loaded.some((group) => group.index === index)) return 'loaded';
    return props.loadingIndexes.includes(index) ? 'loading' : 'pending';
  }

  const cells = computed(() =>
    (props.file?.rowGroups ?? []).map((group) => {
      const state = cellState(group.index);
      const rows = (group.rowEnd - group.rowStart).toLocaleString('en-US');
      return {
        index: group.index,
        classes: CELL_CLASSES[state],
        title: `Row group ${group.index}: ${rows} rows, ${state}`,
      };
    }),
  );

  const stats = computed(() => {
    const file = props.file;
    if (!file) return [];
    return [
      {
        label: 'Rows',
        value: props.rowsLoaded.toLocaleString('en-US'),
        of: file.rows.toLocaleString('en-US'),
      },
      {
        label: 'Downloaded',
        value: formatBytes(props.bytesRead),
        of: formatBytes(file.byteLength),
      },
      { label: 'Range requests', value: String(props.requests), of: null },
    ];
  });

  return { places: PLACES, cells, stats };
}
