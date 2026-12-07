<script setup lang="ts">
  import { VControlNavigation, VControlScale, VMap } from '@geoql/v-maplibre';
  import { VLayerStarfield } from '@geoql/v-maplibre/starfield';

  usePageGeo({
    title: 'Globe Day/Night - mapcn-vue Examples',
    description:
      'Real-time sun tracking based on your location and current time.',
  });

  defineOgImage('SiteDoc', {
    title: 'Globe Day/Night',
    description:
      'Real-time sun tracking based on your location and current time.',
    category: 'Examples',
  });

  const {
    mapOptions,
    sunAzimuth,
    sunAltitude,
    localSunAltitude,
    skyMode,
    codeExample,
  } = useGlobeDayNightExample();
</script>

<template>
  <ComponentDemo
    title="Globe Day/Night"
    description="Real-time sun tracking based on your location and current time. Stars fade automatically during daytime."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden bg-black">
      <div
        class="absolute left-3 top-3 z-10 rounded-lg border border-white/10 bg-black/70 px-3 py-2 backdrop-blur-xl"
      >
        <p class="text-xs text-white/70">
          <span class="mr-1 font-medium text-white capitalize">{{
            skyMode
          }}</span>
          &middot; Lng {{ sunAzimuth }}&deg; &middot; Decl
          {{ sunAltitude }}&deg; &middot; Local {{ localSunAltitude }}&deg;
        </p>
      </div>

      <ClientOnly>
        <VMap :options="mapOptions" class="size-full">
          <VLayerStarfield
            galaxy-texture-url="/milkyway.jpg"
            :star-count="5000"
            :star-size="2.5"
            :sun-enabled="true"
            :sun-azimuth="sunAzimuth"
            :sun-altitude="sunAltitude"
            :fade-altitude="localSunAltitude"
            before="satellite"
          />
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
        </VMap>
        <template #fallback>
          <div class="size-full bg-black"></div>
        </template>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>
