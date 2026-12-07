import type { Map as MaplibreMap } from 'maplibre-gl';
import type { HoverState } from '~/types/climate';

const HOVER_DELAY_MS = 200;

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
import {
  VMap,
  VControlNavigation,
  VControlScale,
  VLayerMaplibreGeojson,
  VMarker,
} from '@geoql/v-maplibre';

const { mapStyle } = useMapStyle();

const mapOptions = computed(() => ({
  style: mapStyle.value,
  center: [10, 25],
  zoom: 1.4,
}));

const zones = await $fetch('/data/climate/country-zones.geojson');

function buildFillColorExpression() {
  const expr = ['match', ['get', 'koppen_class']];
  // ... map all 30 Köppen classes to their colors
  expr.push('#cccccc');
  return expr;
}
</script>

<template>
  <VMap :options="mapOptions" class="size-full">
    <VControlNavigation position="top-right" />
    <VControlScale position="bottom-left" />

    <VLayerMaplibreGeojson
      source-id="zones"
      layer-id="zones-fill"
      :source="{ type: 'geojson', data: zones }"
      :layer="{
        id: 'zones-fill',
        type: 'fill',
        source: 'zones',
        paint: {
          'fill-color': buildFillColorExpression(),
          'fill-opacity': 0.78,
        },
      }"
    />

    <VMarker
      v-for="label in regionLabels"
      :key="label.klass"
      :coordinates="label.anchor"
    >
      <div class="text-xs font-semibold">
        Climate of {{ label.exemplarName }}
      </div>
    </VMarker>
  </VMap>
</template>`;

export function useClimatePage() {
  const climate = useClimateEquivalents();
  const { mapStyle } = useMapStyle();
  const mapId = useId();
  const isMobile = useMediaQuery('(pointer: coarse)');
  const isSmallScreen = useMediaQuery('(max-width: 719px)');

  const mapOptions = computed(() => ({
    container: `climate-equivalents-${mapId}`,
    style: mapStyle.value,
    center: [10, 25] as [number, number],
    zoom: 1.4,
  }));

  let hoverTimer: ReturnType<typeof setTimeout> | null = null;

  function handleMapMouseMove(
    iso: string,
    klass: number,
    lngLat: HoverState['lngLat'],
  ): void {
    if (isMobile.value) return;
    if (!climate.hasEverSelected.value) return;

    if (hoverTimer) clearTimeout(hoverTimer);
    hoverTimer = setTimeout(() => {
      hoverTimer = null;
      climate.setHoverState({ iso, klass, lngLat });
    }, HOVER_DELAY_MS);
  }

  function handleMapMouseLeave(): void {
    if (isMobile.value) return;
    if (hoverTimer) {
      clearTimeout(hoverTimer);
      hoverTimer = null;
    }
    climate.setHoverState(null);
  }

  function handleMapClick(
    iso: string,
    klass: number,
    lngLat: HoverState['lngLat'],
  ): void {
    const sel = climate.selectedCountry.value;
    if (sel && iso === sel.iso) {
      climate.setHoverState({ iso, klass, lngLat });
      climate.openDetail(klass);
      return;
    }
    climate.selectCountry(iso);
  }

  function handleLabelClick(klass: number): void {
    climate.openDetail(klass);
  }

  function handleLabelShuffle(klass: number): void {
    climate.shuffleOne(klass);
  }

  function handleMapLoad(map: MaplibreMap): void {
    climate.attachMap(map);
  }

  function handleMapUnload(): void {
    climate.detachMap();
  }

  const countryOutlineSource = computed(() => {
    if (!climate.selectedCountry.value) return null;
    return climate.getCountryOutline(climate.selectedCountry.value.iso);
  });

  const detailContext = computed(() => climate.getDetailContext());

  const opacityModel = computed<number[]>({
    get: () => [Math.round(climate.layerOpacity.value * 100)],
    set: (v) => {
      climate.layerOpacity.value = (v[0] ?? 80) / 100;
    },
  });

  const opacityPct = computed(() =>
    Math.round(climate.layerOpacity.value * 100),
  );

  function setOpacity(value: number[]): void {
    opacityModel.value = value;
  }

  function handleMethodologyClick(): void {
    if (isSmallScreen.value) {
      climate.openSheet(climate.METHODOLOGY_HTML);
    } else {
      if (climate.methodologyOpen.value) {
        climate.closeMethodology();
      } else {
        climate.openMethodology();
      }
    }
  }

  onMounted(() => {
    // Fit treemap to the w-80 (320px) panel minus its p-4 padding.
    climate.treemapContainerW.value = 272;
    climate.treemapContainerH.value = 200;
    climate.loadData();
    climate.updateTreemap();
  });

  const mapProps = computed(() => ({
    mapOptions: mapOptions.value,
    zones: climate.zones.value,
    fillColorExpression: climate.fillColorExpression.value,
    fillOpacityExpression: climate.fillOpacityExpression.value,
    selectedIso: climate.selectedCountry.value?.iso ?? null,
    countryOutlineSource: countryOutlineSource.value,
    regionLabels: climate.regionLabels.value,
    selectedCountry: climate.selectedCountry.value,
    hoverState: climate.hoverState.value,
    hoverPopupHtml: climate.hoverPopupHtml.value,
    hoverPopupLngLat: climate.hoverPopupLngLat.value,
    isMobile: isMobile.value,
  }));

  const mapHandlers = {
    mapLoad: handleMapLoad,
    mapUnload: handleMapUnload,
    mapClick: handleMapClick,
    mapMouseMove: handleMapMouseMove,
    mapMouseLeave: handleMapMouseLeave,
    labelClick: handleLabelClick,
    labelShuffle: handleLabelShuffle,
  };

  const panelProps = computed(() => ({
    countryOptions: climate.countryOptions.value,
    selectedIso: climate.selectedCountry.value?.iso ?? null,
    hasSelection: !!climate.selectedCountry.value,
    opacityModel: opacityModel.value,
    opacityPct: opacityPct.value,
    selectedCountryName: climate.selectedCountry.value?.name ?? null,
    treemapCells: climate.treemapCells.value,
    detailView: climate.detailView.value,
    detailContext: detailContext.value,
    treemapContainerW: climate.treemapContainerW.value,
    treemapContainerH: climate.treemapContainerH.value,
  }));

  const panelHandlers = {
    selectCountry: climate.selectCountry,
    randomCountry: climate.randomCountry,
    shuffleAll: climate.shuffleAll,
    clearSelection: climate.clearSelection,
    'update:opacityModel': setOpacity,
    openDetail: climate.openDetail,
    closeDetail: climate.closeDetail,
    shuffleOne: climate.shuffleOne,
  };

  const overlayProps = computed(() => ({
    isSmallScreen: isSmallScreen.value,
    methodologyOpen: climate.methodologyOpen.value,
    sheetOpen: climate.sheetOpen.value,
    countryName: climate.selectedCountry.value?.name ?? '',
    detailKlass: climate.detailView.value?.klass ?? null,
    detailContext: detailContext.value,
    html: climate.sheetHtml.value,
  }));

  const overlayHandlers = {
    openMethodology: handleMethodologyClick,
    closeMethodology: climate.closeMethodology,
    closeSheet: climate.closeSheet,
    shuffleOne: climate.shuffleOne,
  };

  return {
    isLoading: climate.isLoading,
    error: climate.error,
    mapProps,
    mapHandlers,
    panelProps,
    panelHandlers,
    overlayProps,
    overlayHandlers,
    codeExample: CODE_EXAMPLE,
  };
}
