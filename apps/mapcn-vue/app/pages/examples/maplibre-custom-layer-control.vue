<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLayerGroup,
    VLayerMaplibreCustom,
    VLayerMaplibreGeojson,
  } from '@geoql/v-maplibre';

  usePageGeo({
    title: 'Custom Layer Control - mapcn-vue Examples',
    description:
      'Control the opacity and visibility of a MapLibre custom WebGL layer with VControlLayerGroup and a layer adapter.',
  });

  defineOgImage('SiteDoc', {
    title: 'Custom Layer Control',
    description:
      'Control the opacity and visibility of a MapLibre custom WebGL layer with VControlLayerGroup and a layer adapter.',
    category: 'MapLibre',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();
  const { layers, outline, customLayer, codeExample } = useCustomLayerControl();

  const mapOptions = computed(() => ({
    container: `custom-layer-control-${mapId}`,
    style: mapStyle.value,
    center: [-96, 37.5] as [number, number],
    zoom: 3,
  }));
</script>

<template>
  <ComponentDemo
    title="Custom Layer Control"
    description="VControlLayerGroup drives a MapLibre custom WebGL layer through a per-layer adapter: the eye hides it, the slider calls the layer's own setOpacity."
    :code="codeExample"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerMaplibreCustom :layer="customLayer" before="field-outline" />
          <VLayerMaplibreGeojson
            source-id="field-outline-source"
            layer-id="field-outline"
            :source="{ type: 'geojson', data: outline }"
            :layer="{
              id: 'field-outline',
              type: 'line',
              source: 'field-outline-source',
              paint: { 'line-color': '#d53e4f', 'line-width': 2 },
            }"
          />
          <VControlLayerGroup
            :layers="layers"
            title="Layers"
            position="top-left"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
