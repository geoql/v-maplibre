<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglMVT } from '@geoql/v-maplibre/deck.gl';
  import type { CategoryLegendItem } from '@geoql/v-maplibre';
  import mvtWorkerUrl from '@loaders.gl/mvt/mvt-worker.js?url';
  import type { MVTFeature } from '~/types/mvt';

  usePageGeo({
    title: 'MVT Layer (deck.gl) - mapcn-vue Examples',
    description: 'Mapbox Vector Tiles visualization with deck.gl.',
  });

  defineOgImage('SiteDoc', {
    title: 'MVT Layer (deck.gl)',
    description: 'Mapbox Vector Tiles visualization with deck.gl.',
    category: 'deck.gl',
  });

  const mapId = useId();
  const { mapStyle } = useMapStyle();

  const mapOptions = computed(() => ({
    container: `mvt-example-${mapId}`,
    style: mapStyle.value,
    center: [-74.01, 40.707] as [number, number],
    zoom: 14,
    pitch: 45,
  }));

  const MVT_URL = 'https://tiles.openfreemap.org/planet/{z}/{x}/{y}.pbf';

  // loaders.gl gets its tile-parsing worker from unpkg.com by default. This
  // serves the same file from the installed npm package.
  const MVT_LOAD_OPTIONS = { mvt: { workerUrl: mvtWorkerUrl } };

  const getFillColor = (f: unknown): [number, number, number, number] => {
    const feature = f as MVTFeature;
    const layer = feature.properties?.layerName;
    if (layer === 'building') return [74, 80, 87, 200];
    if (layer === 'water') return [64, 164, 223, 200];
    if (layer === 'park') return [76, 175, 80, 200];
    return [200, 200, 200, 100];
  };

  const getLineColor = (): [number, number, number] => [255, 255, 255];

  const legendItems: CategoryLegendItem[] = [
    { value: 'building', label: 'Building', color: '#4a5057' },
    { value: 'water', label: 'Water', color: '#40a4df' },
    { value: 'park', label: 'Park', color: '#4caf50' },
    { value: 'other', label: 'Other', color: '#c8c8c8' },
  ];

  const SCRIPT_END = '</' + 'script>';
  const SCRIPT_START = '<' + 'script setup lang="ts">';

  const codeExample = `${SCRIPT_START}
                  import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                  import { VLayerDeckglMVT } from '@geoql/v-maplibre/deck.gl';

                  const mapOptions = {
                  style: 'https://basemaps.cartocdn.com/gl/dark-matter-nolabels-gl-style/style.json',
                  center: [-74.01, 40.707],
                  zoom: 14,
                  pitch: 45,
                  };

                  // OpenFreeMap vector tiles (OpenMapTiles schema)
                  const MVT_URL = 'https://tiles.openfreemap.org/planet/{z}/{x}/{y}.pbf';

                  // Serve the loaders.gl worker from your app, not from unpkg.com.
                  import mvtWorkerUrl from '@loaders.gl/mvt/mvt-worker.js?url';
                  const loadOptions = { mvt: { workerUrl: mvtWorkerUrl } };

                  const getFillColor = (f) => {
                  const layer = f.properties?.layerName;
                  if (layer === 'building') return [74, 80, 87, 200];
                  if (layer === 'water') return [64, 164, 223, 200];
                  if (layer === 'park') return [76, 175, 80, 200];
                  return [200, 200, 200, 100];
                  };
                ${SCRIPT_END}

                <template>
                  <VMap :options="mapOptions" class="h-125 w-full">
                    <VControlNavigation position="top-right" />
                    <VLayerDeckglMVT
                      id="mvt-layer"
                      :data="MVT_URL"
                      :load-options="loadOptions"
                      :get-fill-color="getFillColor"
                      :get-line-color="[255, 255, 255]"
                      :line-width-min-pixels="1"
                      :pickable="true"
                    />
                  </VMap>
                </template>`;
</script>

<template>
  <ComponentDemo
    title="MVT Layer (deck.gl)"
    description="Render Mapbox Vector Tiles with custom styling using deck.gl."
    :code="codeExample"
    registry="map-deckgl-geo"
    full-width
    class="h-full"
  >
    <div class="size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerDeckglMVT
            id="mvt-layer"
            :data="MVT_URL"
            :load-options="MVT_LOAD_OPTIONS"
            :get-fill-color="getFillColor"
            :get-line-color="getLineColor"
            :line-width-min-pixels="1"
            :pickable="true"
          />
          <VControlLegend
            :layer-ids="['mvt-layer']"
            position="bottom-left"
            type="category"
            title="Feature Type"
            :items="legendItems"
            :interactive="false"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
