<script setup lang="ts">
  import { VMap, VControlNavigation, VControlScale } from '@geoql/v-maplibre';
  import { VLayerDeckglText } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Text Layer (deck.gl) - mapcn-vue Examples',
    description: 'Render text labels at geographic locations.',
  });

  defineOgImage('SiteDoc', {
    title: 'Text Layer (deck.gl)',
    description: 'Render text labels at geographic locations.',
    category: 'deck.gl',
  });

  const mapId = useId();
  const { mapStyle } = useMapStyle();
  const colorMode = useColorMode();

  const mapOptions = computed(() => ({
    container: `text-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.78] as [number, number],
    zoom: 12,
  }));

  const textColor = computed<[number, number, number, number]>(() =>
    colorMode.value === 'dark' ? [255, 255, 255, 255] : [0, 0, 0, 255],
  );

  const { textData, getPosition, getText, codeExample } =
    useDeckglTextExample();
</script>

<template>
  <ComponentDemo
    title="Text Layer (deck.gl)"
    description="Render text labels at geographic locations for place names and annotations."
    :code="codeExample"
    registry="map-deckgl-core"
    full-width
    class="h-full"
  >
    <div class="size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerDeckglText
            id="text-layer"
            :data="textData"
            :get-position="getPosition"
            :get-text="getText"
            :get-size="20"
            :get-color="textColor"
            font-family="Arial"
            :pickable="true"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
