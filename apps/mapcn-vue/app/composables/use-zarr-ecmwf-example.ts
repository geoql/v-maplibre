import type { RenderTileResult } from '@developmentseed/deck.gl-raster';
import type {
  GetTileDataOptions,
  ZarrInput,
} from '@developmentseed/deck.gl-zarr';
import type { Array as ZarrArray, Readable } from 'zarrita';
import type { ZarrSelection, ZarrTileData } from '~/types/zarr';
import { registerCspSafeZarrCodecs } from '~/utils/zarr-codecs';

const ZARR_URL =
  'https://data.source.coop/dynamical/ecmwf-ifs-ens-forecast-15-day-0-25-degree/v0.1.0.zarr';
const VARIABLE = 'temperature_2m';

// The ECMWF source store isn't GeoZarr-compliant; we inject the synthetic
// attrs object that zarrita's parseGeoZarrMetadata expects. Mirrors
// upstream `dynamical-zarr-ecmwf/src/ecmwf/metadata.ts`.
const ECMWF_GEOZARR_ATTRS = {
  'spatial:dimensions': ['latitude', 'longitude'],
  'spatial:transform': [0.25, 0, -180, 0, -0.25, 90],
  'spatial:shape': [721, 1440],
  'proj:code': 'EPSG:4326',
} as const;

const CODE_EXAMPLE = `<script setup lang="ts">
import { VMap } from '@geoql/v-maplibre';
import { VLayerZarr } from '@geoql/v-maplibre/geotiff';
import * as zarr from 'zarrita';

const ZARR_URL = 'https://.../ecmwf.zarr';
const node = shallowRef<unknown>(null);

onMounted(async () => {
  const store = await zarr.withConsolidatedMetadata(
    new zarr.FetchStore(ZARR_URL),
    { format: 'v3' },
  );
  const root = await zarr.open.v3(store, { kind: 'group' });
  node.value = await zarr.open.v3(
    root.resolve('temperature_2m'),
    { kind: 'array' },
  );
});

const selection = { init_time: 0, lead_time: 0, ensemble_member: 0 };
</script>

<template>
  <VMap :options="mapOptions">
    <VLayerZarr
      v-if="node"
      id="ecmwf"
      :node="node"
      :selection="selection"
      :get-tile-data="getTileData"
      :render-tile="renderTile"
    />
  </VMap>
</template>`;

export function useZarrEcmwfExample() {
  const loading = ref(true);
  const error = ref<string | null>(null);
  // zarrita Array (opened on mount). Kept as shallowRef — the array is a deep
  // non-reactive zarrita instance; reactive tracking would explode.
  const zarrNode = shallowRef<ZarrInput | null>(null);
  const initTimeIdx = ref<number>(0);
  const initTimeCount = ref<number>(0);

  const selection = computed(() => ({
    init_time: initTimeIdx.value,
    lead_time: 0,
    ensemble_member: 0,
  }));

  // Tile fetch: zarrita slice on the spatial dims (returned in sliceSpec).
  async function getTileData(
    arr: ZarrArray<'float32', Readable>,
    options: GetTileDataOptions,
  ): Promise<ZarrTileData> {
    const zarr = await import('zarrita');
    const result = await zarr.get(arr, options.sliceSpec as ZarrSelection);
    return {
      data: result.data,
      width: options.width,
      height: options.height,
    };
  }

  // Simple grayscale render: pass the Float32 data into an ImageData via a
  // canvas. For a production colormap pipeline see the upstream ECMWF demo.
  // The store keeps `temperature_2m` in degrees Celsius (measured range over
  // the full globe: -59.75 °C … 38.5 °C), so the rescale window is in °C.
  function renderTile(data: ZarrTileData): RenderTileResult {
    const float = data.data as Float32Array;
    const { width, height } = data;
    const pixels = new Uint8ClampedArray(width * height * 4);
    // Rescale -60 °C..40 °C → 0..255.
    const min = -60;
    const max = 40;
    for (let i = 0; i < float.length; i++) {
      const v = ((float[i]! - min) / (max - min)) * 255;
      const c = Math.max(0, Math.min(255, v));
      pixels[i * 4] = c;
      pixels[i * 4 + 1] = c;
      pixels[i * 4 + 2] = c;
      pixels[i * 4 + 3] = 255;
    }
    return {
      image: new ImageData(pixels, width, height),
    } as RenderTileResult;
  }

  // The ECMWF Open Data zarr URL requires a working public mirror. When that
  // mirror is offline (common — coop / dynamical hosts come and go), the
  // example falls back to documentation-only mode so the page stays useful
  // as a code reference without spamming the console with fetch errors.
  onMounted(async () => {
    try {
      loading.value = true;
      error.value = null;
      // The store's chunks are Blosc compressed (Zstandard inside a Blosc
      // container). zarrita's default `blosc` codec is numcodecs' Emscripten
      // build, which needs `unsafe-eval` and is therefore blocked by this
      // app's Content-Security-Policy. Swap in the pure-JS codec before any
      // chunk is read.
      registerCspSafeZarrCodecs();
      const zarr = await import('zarrita');
      const probe = await fetch(`${ZARR_URL}/zarr.json`, {
        method: 'HEAD',
        mode: 'cors',
      }).catch(() => null);
      if (!probe || !probe.ok) {
        throw new Error(
          'ECMWF Open Data zarr mirror (data.source.coop) is unreachable. See the code example for the integration pattern; switch ZARR_URL to your own GeoZarr v3 source to render live data.',
        );
      }
      const store = await zarr.withConsolidatedMetadata(
        new zarr.FetchStore(ZARR_URL),
        { format: 'v3' },
      );
      const root = await zarr.open.v3(store, { kind: 'group' });
      const opened = await zarr.open.v3(root.resolve(VARIABLE), {
        kind: 'array',
      });
      zarrNode.value = opened;
      initTimeCount.value = opened.shape[0] ?? 0;
      initTimeIdx.value = Math.max(0, initTimeCount.value - 1);
    } catch (err) {
      error.value = err instanceof Error ? err.message : String(err);
    } finally {
      loading.value = false;
    }
  });

  return {
    loading,
    error,
    zarrNode,
    initTimeIdx,
    initTimeCount,
    ecmwfGeozarrAttrs: ECMWF_GEOZARR_ATTRS,
    selection,
    getTileData,
    renderTile,
    codeExample: CODE_EXAMPLE,
  };
}
