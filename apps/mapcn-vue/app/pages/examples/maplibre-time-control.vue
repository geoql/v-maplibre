<script setup lang="ts">
  import { useMediaQuery } from '@vueuse/core';
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlTime,
    VLayerMaplibreGeojson,
  } from '@geoql/v-maplibre';

  usePageGeo({
    title: 'Time Control - mapcn-vue Examples',
    description:
      'Step through forecast days with VControlTime: slider, play/pause, step labels, keyboard and screen-reader support.',
  });

  defineOgImage('SiteDoc', {
    title: 'Time Control',
    description:
      'Step through forecast days with VControlTime: slider, play/pause, step labels, keyboard and screen-reader support.',
    category: 'MapLibre',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();
  const isPhone = useMediaQuery('(max-width: 767px)');
  const { days, day, playing, data, layer } = useTimeControlExample();

  const mapOptions = computed(() => ({
    container: `time-control-${mapId}`,
    style: mapStyle.value,
    center: [8, 47] as [number, number],
    zoom: 3.3,
  }));

  const SCRIPT_END = '</' + 'script>';
  const SCRIPT_START = '<' + 'script setup lang="ts">';
  const codeExample = `${SCRIPT_START}
    import { VMap, VControlScale, VControlTime } from '@geoql/v-maplibre';

    const days = ['Mon 14', 'Tue 15', 'Wed 16', 'Thu 17', 'Fri 18', 'Sat 19', 'Sun 20'];
    const day = ref(0); // drive your layer from this index
  ${SCRIPT_END}

  <template>
    <VMap :options="mapOptions">
      <VControlScale position="bottom-left" />
      <!-- a map-corner control -->
      <VControlTime v-model="day" :steps="days" title="Forecast" position="bottom-right" loop />
    </VMap>

    <!-- or inline, inside any panel or bottom sheet -->
    <VControlTime v-model="day" :steps="days" title="Forecast" position="inline" />
  </template>`;
</script>

<template>
  <ComponentDemo
    title="Time Control"
    description="VControlTime steps through discrete times: slider, play/pause, step labels. Arrow keys, Home and End move the slider; screen readers hear the step label. A corner control on wide screens, inline in a bottom sheet on phones."
    :code="codeExample"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerMaplibreGeojson
            source-id="forecast-source"
            layer-id="forecast-cities"
            :source="{ type: 'geojson', data }"
            :layer="layer"
          />
          <VControlTime
            v-if="!isPhone"
            v-model="day"
            v-model:playing="playing"
            :steps="days"
            title="Forecast"
            position="bottom-right"
            loop
          />
        </VMap>
        <MapPanel v-if="isPhone" title="Forecast" :default-open="false">
          <VControlTime
            v-model="day"
            v-model:playing="playing"
            :steps="days"
            title="Forecast day"
            position="inline"
            loop
          />
        </MapPanel>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
