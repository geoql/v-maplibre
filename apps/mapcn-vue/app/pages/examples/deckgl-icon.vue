<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglIcon } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Icon Layer (deck.gl) - mapcn-vue Examples',
    description: 'Render icons/sprites at geographic locations.',
  });

  defineOgImage('SiteDoc', {
    title: 'Icon Layer (deck.gl)',
    description: 'Render icons/sprites at geographic locations.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `icon-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.78] as [number, number],
    zoom: 12,
  }));

  const {
    iconMapping,
    iconData,
    legendItems,
    getPosition,
    getColor,
    getIcon,
    codeExample,
  } = useDeckglIconExample();
</script>

<template>
  <ComponentDemo
    title="Icon Layer (deck.gl)"
    description="Render icons and sprites at geographic locations for points of interest."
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
          <VLayerDeckglIcon
            id="icon-layer"
            :data="iconData"
            :get-position="getPosition"
            :get-icon="getIcon"
            :get-color="getColor"
            :get-size="40"
            icon-atlas="https://raw.githubusercontent.com/visgl/deck.gl-data/master/website/icon-atlas.png"
            :icon-mapping="iconMapping"
            :pickable="true"
          />
          <VControlLegend
            position="bottom-left"
            type="category"
            title="Points of Interest"
            :layer-ids="['icon-layer']"
            :items="legendItems"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
