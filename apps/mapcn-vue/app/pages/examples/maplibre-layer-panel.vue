<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLayerGroup,
    VControlLegend,
    VLayerMaplibreGeojson,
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
  const { control, outline, cities, legend, onLoaded, zoomTo, remove } =
    useLayerPanelExample();

  const mapOptions = computed(() => ({
    container: `layer-panel-${mapId}`,
    style: mapStyle.value,
    center: [-96, 38] as [number, number],
    zoom: 3,
  }));

  const SCRIPT_END = '</' + 'script>';
  const SCRIPT_START = '<' + 'script setup lang="ts">';
  const codeExample = `${SCRIPT_START}
    import { VMap, VMapPanel, VControlLayerGroup, VControlLegend, useLayerControl } from '@geoql/v-maplibre';

    const map = shallowRef(null); // set from @loaded
    const groups = [{ id: 'weather', title: 'Weather' }, { id: 'reference', title: 'Reference' }];
    const layers = ref([
      { id: 'temperature-field', title: 'Temperature', group: 'weather', adapter },
      { id: 'field-outline', title: 'Forecast area', group: 'weather' },
      { id: 'cities', title: 'Cities', group: 'reference' },
    ]);
    // One state for the list, the legend and your own buttons.
    const control = useLayerControl({ layers, groups, map });
  ${SCRIPT_END}

  <template>
    <VMap :options="mapOptions" @loaded="map = $event">…</VMap>
    <VMapPanel title="Layers">
      <VControlLayerGroup :control="control" position="inline">
        <template #layer-actions="{ layer, showOnly }">
          <MyMenu @zoom="zoomTo(layer.id)" @only="showOnly" />
        </template>
      </VControlLayerGroup>
      <!-- dims when the Weather group is hidden -->
      <VControlLegend :control="control" :layer-ids="['temperature-field']"
        type="gradient" :items="legend" position="inline" />
    </VMapPanel>
  </template>`;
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
          <VLayerMaplibreGeojson
            source-id="layer-panel-outline"
            layer-id="field-outline"
            :source="{ type: 'geojson', data: outline }"
            :layer="{
              id: 'field-outline',
              type: 'line',
              source: 'layer-panel-outline',
              paint: { 'line-color': '#d53e4f', 'line-width': 2 },
            }"
          />
          <VLayerMaplibreGeojson
            source-id="layer-panel-cities"
            layer-id="cities"
            :source="{ type: 'geojson', data: cities }"
            :layer="{
              id: 'cities',
              type: 'circle',
              source: 'layer-panel-cities',
              paint: {
                'circle-radius': 6,
                'circle-color': '#111827',
                'circle-stroke-color': '#ffffff',
                'circle-stroke-width': 2,
              },
            }"
          />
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
