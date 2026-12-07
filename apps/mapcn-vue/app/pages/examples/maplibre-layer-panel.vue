<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLayerGroup,
    VControlLegend,
  } from '@geoql/v-maplibre';

  usePageGeo({
    title: 'Layer Panel - mapcn-vue Examples',
    description:
      'A layer list with named groups, per-layer actions and a legend that follows group visibility, rendered inside a panel.',
  });

  defineOgImage('SiteDoc', {
    title: 'Layer Panel',
    description:
      'A layer list with named groups, per-layer actions and a legend that follows group visibility, rendered inside a panel.',
    category: 'MapLibre',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();
  const {
    control,
    outline,
    cities,
    legend,
    codeExample,
    onLoaded,
    zoomTo,
    remove,
  } = useLayerPanelExample();

  const mapOptions = computed(() => ({
    container: `layer-panel-${mapId}`,
    style: mapStyle.value,
    center: [-96, 38] as [number, number],
    zoom: 3,
  }));
</script>

<template>
  <ComponentDemo
    title="Layer Panel"
    description="One useLayerControl state drives a grouped layer list with a ⋯ menu per row and a legend, both inside a panel instead of a map corner. A layer draws only when its group and itself are on; the legend dims with its group."
    :code="codeExample"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap
          :key="mapStyle"
          :options="mapOptions"
          class="size-full"
          @loaded="onLoaded"
        >
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <ExamplesLayerPanelDataLayers :outline="outline" :cities="cities" />
        </VMap>
        <MapPanel title="Layers" panel-width="w-80">
          <div class="flex flex-col gap-3">
            <VControlLayerGroup
              :control="control"
              position="inline"
              :collapsible="false"
              title="Layers"
            >
              <template #layer-actions="{ layer, showOnly }">
                <ExamplesLayerPanelLayerActions
                  :layer-id="layer.id"
                  :title="layer.title"
                  @zoom="zoomTo"
                  @only="showOnly"
                  @remove="remove"
                />
              </template>
            </VControlLayerGroup>
            <VControlLegend
              :control="control"
              :layer-ids="['temperature-field']"
              type="gradient"
              title="Temperature"
              :items="legend"
              position="inline"
              :interactive="false"
            />
          </div>
        </MapPanel>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
