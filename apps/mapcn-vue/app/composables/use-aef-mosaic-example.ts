import type { Map as MaplibreMap } from 'maplibre-gl';
import type { RenderTileResult } from '@developmentseed/deck.gl-raster';
import type {
  GetTileDataOptions,
  ZarrInput,
} from '@developmentseed/deck.gl-zarr';
import * as zarr from 'zarrita';
import { SampleAefRgb } from '~/utils/gpu/sample-aef-rgb';
import type { AefTileData, ZarrSelection } from '~/types/zarr';

const ZARR_URL = 'https://data.source.coop/tge-labs/aef-mosaic';
const VARIABLE = 'embeddings';
const NUM_BANDS = 64;
const NUM_YEARS = 9;
const YEAR_ORIGIN = 2017;
const MIN_ZOOM = 10;

const LOCATIONS = [
  {
    id: 'sf-bay',
    label: 'San Francisco Bay',
    longitude: -122.4500106165,
    latitude: 37.7691860287,
    zoom: 13,
  },
  {
    id: 'iowa-corn',
    label: 'Iowa corn belt',
    longitude: -93.5,
    latitude: 42.0,
    zoom: 13,
  },
  {
    id: 'amazon-frontier',
    label: 'Amazon frontier (Rondônia)',
    longitude: -62.2,
    latitude: -9.5,
    zoom: 12,
  },
  {
    id: 'nile-delta',
    label: 'Nile delta',
    longitude: 31.2,
    latitude: 30.8,
    zoom: 12,
  },
  {
    id: 'alaska-north-slope',
    label: 'Alaska North Slope',
    longitude: -150.0,
    latitude: 69.5,
    zoom: 12,
  },
] as const;

const DEFAULT_LOCATION = LOCATIONS[0];
const DEFAULT_YEAR_IDX = 8;
const DEFAULT_R_BAND = 0;
const DEFAULT_G_BAND = 16;
const DEFAULT_B_BAND = 32;
const DEFAULT_RESCALE_MIN = -0.3;
const DEFAULT_RESCALE_MAX = 0.3;

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
import { VMap } from '@geoql/v-maplibre';
import { VLayerZarr } from '@geoql/v-maplibre/geotiff';
import { SampleAefRgb } from '~/utils/gpu/sample-aef-rgb';
import * as zarr from 'zarrita';

const node = shallowRef(null);
const yearIdx = ref(8);
const rBand = ref(0), gBand = ref(16), bBand = ref(32);
const rescaleMin = ref(-0.3), rescaleMax = ref(0.3);

onMounted(async () => {
  const store = new zarr.FetchStore(
    'https://data.source.coop/tge-labs/aef-mosaic',
  );
  const root = await zarr.open.v3(store, { kind: 'group' });
  node.value = await zarr.open.v3(root.resolve('embeddings'), {
    kind: 'array',
  });
});

const selection = computed(() => ({
  time: yearIdx.value,
  band: null,
}));

async function getTileData(arr, { device, sliceSpec, width, height }) {
  const chunk = await zarr.get(arr, sliceSpec);
  const texture = device.createTexture({
    dimension: '2d-array',
    format: 'r8sint',
    width, height, depth: 64,
    data: chunk.data,
  });
  return { texture, width, height };
}

function renderTile(data) {
  return {
    renderPipeline: [{
      module: SampleAefRgb,
      props: {
        dataTex: data.texture,
        rBandIdx: rBand.value,
        gBandIdx: gBand.value,
        bBandIdx: bBand.value,
        rescaleMin: rescaleMin.value,
        rescaleMax: rescaleMax.value,
      },
    }],
  };
}
</script>

<template>
  <VMap :options="mapOptions">
    <VLayerZarr
      v-if="node"
      id="aef"
      :node="node"
      :selection="selection"
      :get-tile-data="getTileData"
      :render-tile="renderTile"
    />
  </VMap>
</template>`;

export function useAefMosaicExample() {
  const { mapStyle } = useMapStyle();
  const mapId = useId();
  const mapInstance = shallowRef<MaplibreMap | null>(null);
  const loading = ref(true);
  const error = ref<string | null>(null);

  const zarrNode = shallowRef<ZarrInput | null>(null);
  const rootAttrs = shallowRef<unknown>(null);
  const bandLabels = shallowRef<string[]>([]);

  const locationId = ref<string>(DEFAULT_LOCATION.id);
  const yearIdx = ref(DEFAULT_YEAR_IDX);
  const rBandIdx = ref(DEFAULT_R_BAND);
  const gBandIdx = ref(DEFAULT_G_BAND);
  const bBandIdx = ref(DEFAULT_B_BAND);
  const rescaleMin = ref(DEFAULT_RESCALE_MIN);
  const rescaleMax = ref(DEFAULT_RESCALE_MAX);

  const yearSliderModel = computed({
    get: () => [yearIdx.value],
    set: (v) => {
      yearIdx.value = v[0] ?? DEFAULT_YEAR_IDX;
    },
  });

  const currentLocation = computed(
    () => LOCATIONS.find((l) => l.id === locationId.value) ?? DEFAULT_LOCATION,
  );

  function onMapLoaded(map: MaplibreMap): void {
    mapInstance.value = map;
  }

  const mapOptions = computed(() => ({
    container: `aef-mosaic-example-${mapId}`,
    style: mapStyle.value,
    center: [DEFAULT_LOCATION.longitude, DEFAULT_LOCATION.latitude] as [
      number,
      number,
    ],
    zoom: DEFAULT_LOCATION.zoom,
    minZoom: 2,
  }));

  const selection = computed(() => ({
    time: yearIdx.value,
    band: null,
  }));

  async function getTileData(
    arr: zarr.Array<'int8', zarr.Readable>,
    options: GetTileDataOptions,
  ): Promise<AefTileData> {
    const { device, sliceSpec, width, height, signal } = options;

    const chunk = await zarr.get(arr, sliceSpec as ZarrSelection, { signal });
    const { data } = chunk;

    if (chunk.shape.length !== 3) {
      throw new Error(
        `Expected 3D sliced chunk (band, y, x), got shape [${chunk.shape.join(
          ', ',
        )}]`,
      );
    }
    if (chunk.shape[0] !== NUM_BANDS) {
      throw new Error(
        `Expected depth = ${NUM_BANDS} bands, got ${chunk.shape[0]}`,
      );
    }

    const texture = device.createTexture({
      dimension: '2d-array',
      format: 'r8sint',
      width,
      height,
      depth: NUM_BANDS,
      mipLevels: 1,
      data,
      sampler: {
        minFilter: 'nearest',
        magFilter: 'nearest',
        addressModeU: 'clamp-to-edge',
        addressModeV: 'clamp-to-edge',
      },
    });

    return {
      texture,
      width,
      height,
      byteLength: data.byteLength,
    } as AefTileData;
  }

  // Mirror upstream's makeRenderTile(args) factory: new closure per band/rescale
  // change so VLayerZarr's reactive watch picks it up and rebuilds the layer.
  const renderTile = computed(() => {
    const r = rBandIdx.value;
    const g = gBandIdx.value;
    const b = bBandIdx.value;
    const rMin = rescaleMin.value;
    const rMax = rescaleMax.value;
    return function renderTile(data: AefTileData): RenderTileResult {
      return {
        renderPipeline: [
          {
            module: SampleAefRgb,
            props: {
              dataTex: data.texture,
              rBandIdx: r,
              gBandIdx: g,
              bBandIdx: b,
              rescaleMin: rMin,
              rescaleMax: rMax,
            },
          },
        ],
      };
    };
  });

  watch(locationId, (id) => {
    const loc = LOCATIONS.find((l) => l.id === id);
    if (loc && mapInstance.value) {
      mapInstance.value.flyTo({
        center: [loc.longitude, loc.latitude],
        zoom: loc.zoom,
        duration: 1200,
      });
    }
  });

  onMounted(async () => {
    try {
      loading.value = true;
      error.value = null;
      // The store's chunks are Zstandard compressed. zarrita's default `zstd`
      // codec is numcodecs' Emscripten build, which needs `unsafe-eval` and
      // is therefore blocked by this app's Content-Security-Policy. Swap in
      // the pure-JS codec before any chunk is read.
      registerCspSafeZarrCodecs();
      const store = new zarr.FetchStore(ZARR_URL);
      const root = await zarr.open.v3(store, { kind: 'group' });
      const opened = await zarr.open.v3(root.resolve(VARIABLE), {
        kind: 'array',
      });
      if (!opened.is('int8')) {
        throw new Error(
          `Expected AEF embeddings to be int8, got ${opened.dtype}`,
        );
      }
      rootAttrs.value = root.attrs;
      try {
        const bandArr = await zarr.open.v3(root.resolve('band'), {
          kind: 'array',
        });
        const chunk = await zarr.get(bandArr);
        bandLabels.value = Array.from(chunk.data as Iterable<string>);
      } catch {
        bandLabels.value = Array.from(
          { length: NUM_BANDS },
          (_, i) => `Band ${i}`,
        );
      }
      zarrNode.value = opened;
    } catch (err) {
      error.value = err instanceof Error ? err.message : String(err);
    } finally {
      loading.value = false;
    }
  });

  function setLocationId(value: string): void {
    locationId.value = value;
  }

  function setYearSliderModel(value: number[]): void {
    yearSliderModel.value = value;
  }

  function setRBandIdx(value: number): void {
    rBandIdx.value = value;
  }

  function setGBandIdx(value: number): void {
    gBandIdx.value = value;
  }

  function setBBandIdx(value: number): void {
    bBandIdx.value = value;
  }

  function setRescaleMin(value: number): void {
    rescaleMin.value = value;
  }

  function setRescaleMax(value: number): void {
    rescaleMax.value = value;
  }

  const mapProps = computed(() => ({
    mapOptions: mapOptions.value,
    mapKey: mapStyle.value,
    zarrNode: zarrNode.value,
    selection: selection.value,
    rootAttrs: rootAttrs.value,
    getTileData,
    renderTile: renderTile.value,
  }));

  const mapHandlers = {
    loaded: onMapLoaded,
  };

  const controlsProps = computed(() => ({
    loading: loading.value,
    error: error.value,
    numBands: NUM_BANDS,
    numYears: NUM_YEARS,
    yearOrigin: YEAR_ORIGIN,
    year: yearIdx.value,
    minZoom: MIN_ZOOM,
    locations: LOCATIONS,
    currentLocation: currentLocation.value,
    locationId: locationId.value,
    yearSliderModel: yearSliderModel.value,
  }));

  const controlsHandlers = {
    'update:locationId': setLocationId,
    'update:yearSliderModel': setYearSliderModel,
  };

  const shaderProps = computed(() => ({
    numBands: NUM_BANDS,
    rBandIdx: rBandIdx.value,
    gBandIdx: gBandIdx.value,
    bBandIdx: bBandIdx.value,
    rescaleMin: rescaleMin.value,
    rescaleMax: rescaleMax.value,
  }));

  const shaderHandlers = {
    'update:rBandIdx': setRBandIdx,
    'update:gBandIdx': setGBandIdx,
    'update:bBandIdx': setBBandIdx,
    'update:rescaleMin': setRescaleMin,
    'update:rescaleMax': setRescaleMax,
  };

  return {
    mapProps,
    mapHandlers,
    controlsProps,
    controlsHandlers,
    shaderProps,
    shaderHandlers,
    bandLabels,
    codeExample: CODE_EXAMPLE,
  };
}
