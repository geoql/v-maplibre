import { FLOOD_REGIONS } from '~/composables/use-google-flood';
import type { FloodMarker } from '~/types/flood';

const CODE_EXAMPLE = `<script setup lang="ts">
  import { VMap, VControlNavigation } from '@geoql/v-maplibre';
  import { VLayerDeckglScatterplot } from '@geoql/v-maplibre/deck.gl';

  const { data } = await useFetch('/api/flood-forecasting', {
    method: 'POST',
    query: { endpoint: 'floodStatus:searchLatestFloodStatusByArea' },
    body: { regionCode: 'IN', pageSize: 200, includeNonQualityVerified: true },
  });

  const markers = computed(() =>
    data.value?.floodStatuses?.map(s => ({
      gaugeId: s.gaugeId,
      coordinates: [s.gauge.location.longitude, s.gauge.location.latitude],
      severity: s.severity,
    })) ?? [],
  );
</script>

<template>
  <VMap :options="mapOptions" class="h-125 w-full">
    <VControlNavigation position="top-right" />
    <VLayerDeckglScatterplot
      id="flood-gauges"
      :data="markers"
      :get-position="(d) => d.coordinates"
      :get-fill-color="getSeverityColor"
      :get-radius="getSeverityRadius"
      :radius-min-pixels="5"
      :radius-max-pixels="30"
      :pickable="true"
    />
  </VMap>
</template>`;

export function useGoogleFloodExample() {
  const {
    regionCode,
    loading,
    error,
    floodMarkers,
    significantEvents,
    polygons,
    selectedGauge,
    lastFetch,
    getSeverityColor,
    getSeverityRadius,
    selectGauge,
    clearSelection,
    refresh,
  } = useGoogleFlood();

  const currentRegion = computed(
    () =>
      FLOOD_REGIONS.find((r) => r.code === regionCode.value) ??
      FLOOD_REGIONS[0]!,
  );

  const mapCenter = computed<[number, number]>(
    () => currentRegion.value.center,
  );
  const mapZoom = computed(() => currentRegion.value.zoom);

  onMounted(() => refresh());

  function handleRegionChange(code: string): void {
    regionCode.value = code;
    clearSelection();
    refresh();
  }

  function handleSelectGauge(marker: FloodMarker): void {
    selectGauge(marker);
  }

  function handleClosePopup(): void {
    clearSelection();
  }

  function handleRefresh(): void {
    refresh();
  }

  return {
    regionCode,
    loading,
    error,
    floodMarkers,
    significantEvents,
    polygons,
    selectedGauge,
    lastFetch,
    getSeverityColor,
    getSeverityRadius,
    mapCenter,
    mapZoom,
    handleRegionChange,
    handleSelectGauge,
    handleClosePopup,
    handleRefresh,
    codeExample: CODE_EXAMPLE,
  };
}
