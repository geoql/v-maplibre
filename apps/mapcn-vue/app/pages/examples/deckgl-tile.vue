<script setup lang="ts">
  import { VMap, VControlNavigation, VControlScale } from '@geoql/v-maplibre';
  import { VLayerDeckglTile } from '@geoql/v-maplibre/deck.gl';
  import { BitmapLayer } from '@deck.gl/layers';
  import type { TileProps } from '~/types/deckgl-tile';

  usePageGeo({
    title: 'Tile Layer (deck.gl) - mapcn-vue Examples',
    description: 'Generic tile layer for loading raster or vector tiles.',
  });

  defineOgImage('SiteDoc', {
    title: 'Tile Layer (deck.gl)',
    description: 'Generic tile layer for loading raster or vector tiles.',
    category: 'deck.gl',
  });

  const mapId = useId();
  const { mapStyle } = useMapStyle();

  const mapOptions = computed(() => ({
    container: `tile-example-${mapId}`,
    style: mapStyle.value,
    center: [0, 0] as [number, number],
    zoom: 2,
  }));

  const { tileUrl, tileMaxZoom, codeExample } = useDeckglTileExample();

  const renderSubLayers = (props: unknown) => {
    const tileProps = props as TileProps;
    const {
      tile: { boundingBox },
      data,
    } = tileProps;

    const [min, max] = boundingBox;

    return new BitmapLayer({
      ...tileProps,
      data: undefined,
      image: data,
      bounds: [min[0], min[1], max[0], max[1]] as [
        number,
        number,
        number,
        number,
      ],
    });
  };
</script>

<template>
  <ComponentDemo
    title="Tile Layer (deck.gl)"
    description="Generic tile layer for loading and rendering tiled data with custom sublayers."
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
          <VLayerDeckglTile
            id="tile-layer"
            :data="tileUrl"
            :render-sub-layers="renderSubLayers"
            :min-zoom="0"
            :max-zoom="tileMaxZoom"
            :tile-size="256"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
