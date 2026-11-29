<script setup lang="ts">
  import type { GeoParquetFile, LoadedRowGroup } from '~/types/geoparquet';

  const props = defineProps<{
    file: GeoParquetFile | null;
    loaded: LoadedRowGroup[];
    loadingIndexes: number[];
    rowsLoaded: number;
    bytesRead: number;
    requests: number;
    zoomedOut: boolean;
    minZoom: number;
    error: string | null;
  }>();

  const emit = defineEmits<{ place: [place: [number, number, number]] }>();

  /** Each place sits in a different part of the file's spatial order. */
  const PLACES: { name: string; place: [number, number, number] }[] = [
    { name: 'Newport', place: [-71.3128, 41.4901, 14.5] },
    { name: 'Providence', place: [-71.4128, 41.824, 14.5] },
    { name: 'Block Island', place: [-71.5773, 41.1721, 14] },
  ];

  type CellState = 'loaded' | 'loading' | 'pending';

  const CELL_CLASSES: Record<CellState, string> = {
    loaded: 'border-primary bg-primary text-primary-foreground',
    loading: 'animate-pulse border-primary/60 bg-primary/20 text-foreground',
    pending: 'border-dashed border-border text-muted-foreground',
  };

  function cellState(index: number): CellState {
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
</script>

<template>
  <p v-if="!file && error" class="px-3 py-2.5 text-xs text-destructive">
    {{ error }}
  </p>
  <div v-else-if="!file" class="space-y-2 px-3 py-2.5">
    <div class="h-4 w-1/2 animate-pulse rounded bg-muted" />
    <div class="h-8 w-2/3 animate-pulse rounded bg-muted" />
  </div>
  <div v-else class="space-y-3 px-3 py-2.5">
    <div>
      <p
        class="font-mono text-2xs font-medium uppercase tracking-caps text-muted-foreground"
      >
        Row groups read
      </p>
      <p
        class="text-3xl font-extrabold tabular-nums tracking-tight text-foreground"
      >
        {{ loaded.length }}
        <span class="text-sm font-medium text-muted-foreground">
          of {{ file.rowGroups.length }}
        </span>
      </p>
      <p class="font-mono text-2xs text-muted-foreground">
        GeoParquet {{ file.version ?? 'native types' }} ·
        {{ file.geometryColumn }}: GEOMETRY
      </p>
    </div>

    <ul class="grid grid-cols-6 gap-1" aria-label="Row groups">
      <li
        v-for="cell in cells"
        :key="cell.index"
        class="flex h-7 items-center justify-center rounded-sm border font-mono text-2xs tabular-nums transition-colors"
        :class="cell.classes"
        :title="cell.title"
      >
        {{ cell.index }}
      </li>
    </ul>

    <dl class="space-y-1 border-t border-border pt-2">
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="flex items-baseline justify-between gap-2"
      >
        <dt class="text-2xs text-muted-foreground">{{ stat.label }}</dt>
        <dd class="font-mono text-xs tabular-nums text-foreground">
          {{ stat.value }}
          <span v-if="stat.of" class="text-muted-foreground">
            / {{ stat.of }}
          </span>
        </dd>
      </div>
    </dl>

    <p v-if="zoomedOut" class="text-xs text-warning">
      Zoom in to level {{ minZoom }} to read buildings.
    </p>
    <p v-if="error" class="text-xs text-destructive">{{ error }}</p>

    <div class="border-t border-border pt-2">
      <p
        class="mb-1.5 font-mono text-2xs font-medium uppercase tracking-caps text-muted-foreground"
      >
        Fly to
      </p>
      <div class="flex flex-wrap gap-1.5">
        <Button
          v-for="item in PLACES"
          :key="item.name"
          variant="outline"
          size="sm"
          @click="emit('place', item.place)"
        >
          {{ item.name }}
        </Button>
      </div>
    </div>

    <p class="text-2xs text-muted-foreground">
      Data © OpenStreetMap contributors (ODbL). File by geomermaids.
    </p>
  </div>
</template>
