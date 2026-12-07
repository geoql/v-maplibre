<script setup lang="ts">
  usePageGeo({
    title: 'AC Transit Live (deck.gl) - mapcn-vue Examples',
    description: 'Real-time AC Transit bus tracking with deck.gl layers.',
  });

  defineOgImage('SiteDoc', {
    title: 'AC Transit Live (deck.gl)',
    description: 'Real-time AC Transit bus tracking with deck.gl layers.',
    category: 'deck.gl',
  });

  const {
    mapProps,
    mapHandlers,
    busProps,
    busHandlers,
    stopProps,
    stopHandlers,
    panelProps,
    panelHandlers,
    codeExample,
  } = useActransitExample();
</script>

<template>
  <ComponentDemo
    title="AC Transit Live (deck.gl)"
    description="Real-time bus tracking for AC Transit (Oakland/East Bay) using deck.gl layers. Click a bus to see its trail, or zoom in to see stops."
    :code="codeExample"
    registry="map-deckgl-core"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <ExamplesActransitMapContainer v-bind="mapProps" v-on="mapHandlers" />

        <ExamplesActransitBusPopup v-bind="busProps" v-on="busHandlers" />

        <ExamplesActransitStopPopup v-bind="stopProps" v-on="stopHandlers" />

        <MapPanel title="AC Transit">
          <ExamplesActransitControlPanel
            v-bind="panelProps"
            v-on="panelHandlers"
          />
        </MapPanel>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
