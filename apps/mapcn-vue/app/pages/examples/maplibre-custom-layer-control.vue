<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLayerGroup,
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
  const { layers, outline, ready, onLoaded } = useCustomLayerControl();

  const mapOptions = computed(() => ({
    container: `custom-layer-control-${mapId}`,
    style: mapStyle.value,
    center: [-96, 37.5] as [number, number],
    zoom: 3,
  }));

  const SCRIPT_END = '</' + 'script>';
  const SCRIPT_START = '<' + 'script setup lang="ts">';
  const codeExample = `${SCRIPT_START}
    import { VMap, VControlScale, VControlLayerGroup } from '@geoql/v-maplibre';
    import type { LayerConfig } from '@geoql/v-maplibre';

    // Your custom layer (type: 'custom') and its own opacity setter.
    const field = createFieldCustomLayer('temperature-field', bbox);

    const layers: LayerConfig[] = [
      {
        id: 'temperature-field',
        title: 'Temperature (custom WebGL)',
        // MapLibre has no opacity paint property for custom layers:
        adapter: { getOpacity: field.getOpacity, setOpacity: field.setOpacity },
      },
      { id: 'field-outline', title: 'Field outline' },
    ];

    function onLoaded(map) {
      map.addLayer(field.layer);
    }
  ${SCRIPT_END}

  <template>
    <VMap :options="mapOptions" @loaded="onLoaded">
      <VControlScale position="bottom-left" />
      <VControlLayerGroup :layers="layers" title="Layers" position="top-left" />
    </VMap>
  </template>`;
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
        <VMap
          :key="mapStyle"
          :options="mapOptions"
          class="size-full"
          @loaded="onLoaded"
        >
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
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
            v-if="ready"
            :layers="layers"
            title="Layers"
            position="top-left"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
