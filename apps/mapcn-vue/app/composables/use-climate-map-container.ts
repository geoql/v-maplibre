import type { Map as MaplibreMap, LayerSpecification } from 'maplibre-gl';
import type {
  ClimateMapContainerEmit,
  ClimateMapContainerProps,
} from '~/types/climate';

const COUNTRY_OUTLINE_LAYER: LayerSpecification = {
  id: 'country-highlight-outline',
  type: 'line',
  source: 'climate-country-outline',
  paint: {
    'line-color': '#000',
    'line-width': 1.5,
  },
};

/** Map specs, layers and events of `examples/climate/MapContainer.vue`. */
export function useClimateMapContainer(
  props: ClimateMapContainerProps,
  emit: ClimateMapContainerEmit,
) {
  const mapRef = shallowRef<MaplibreMap | null>(null);
  const basemapSymbolLayerIds: string[] = [];

  // Stable source/layer specs — memoized so the library's deep source watcher
  // (which runs JSON.stringify on the 11MB FeatureCollection) does NOT fire on
  // every parent re-render. These only change when their real deps change.
  const fillSourceSpec = computed(() =>
    props.zones ? { type: 'geojson' as const, data: props.zones } : null,
  );
  const outlineSourceSpec = computed(() =>
    props.zones ? { type: 'geojson' as const, data: props.zones } : null,
  );

  const fillLayerSpec = computed(() => ({
    id: 'zones-fill',
    type: 'fill' as const,
    source: 'climate-zones',
    paint: {
      'fill-color': props.fillColorExpression,
      'fill-opacity': props.fillOpacityExpression,
    },
  }));

  const outlineLayerSpec = computed(() => ({
    id: 'zones-outline',
    type: 'line' as const,
    source: 'climate-zones-outline',
    paint: {
      'line-color': '#222',
      'line-width': 0.25,
      'line-opacity': props.selectedIso ? 0 : 0.35,
    },
  }));

  const popupOptions = {
    closeButton: false,
    closeOnClick: false,
    offset: 12,
    className: 'climate-region-popup',
  };

  function handleMapLoad(map: MaplibreMap): void {
    mapRef.value = map;
    emit('mapLoad', map);

    // Collect basemap symbol layer IDs
    basemapSymbolLayerIds.length = 0;
    basemapSymbolLayerIds.push(
      ...map
        .getStyle()
        .layers.filter((l) => l.type === 'symbol')
        .map((l) => l.id),
    );

    // Wire click on zones-fill
    map.on('click', 'zones-fill', (e) => {
      const feat = e.features?.[0];
      if (!feat) return;
      emit(
        'mapClick',
        feat.properties.iso3 as string,
        feat.properties.koppen_class as number,
        e.lngLat,
      );
    });

    // Set cursor once on enter (not per mousemove — avoids per-pixel style writes)
    map.on('mouseenter', 'zones-fill', () => {
      map.getCanvas().style.cursor = 'pointer';
    });

    // Wire mousemove on zones-fill
    map.on('mousemove', 'zones-fill', (e) => {
      const feat = e.features?.[0];
      if (!feat) {
        emit('mapMouseLeave');
        return;
      }
      emit(
        'mapMouseMove',
        feat.properties.iso3 as string,
        feat.properties.koppen_class as number,
        e.lngLat,
      );
    });

    // Wire mouseleave
    map.on('mouseleave', 'zones-fill', () => {
      map.getCanvas().style.cursor = '';
      emit('mapMouseLeave');
    });

    // Run collision pass after moveend
    map.on('moveend', () => {
      requestAnimationFrame(() => {
        runCollisionPass();
      });
    });
  }

  function handleMarkerClick(klass: number, event: Event): void {
    // Don't fire if shuffle button was clicked
    if ((event.target as HTMLElement)?.closest('.region-label__refresh'))
      return;
    emit('labelClick', klass);
  }

  function handleMarkerShuffle(klass: number, event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    emit('labelShuffle', klass);
  }

  function runCollisionPass(): void {
    const PAD = 4;
    const markers = [...document.querySelectorAll('.region-label-marker')];
    if (!markers.length) return;

    const sorted = [...markers].sort((a, b) => {
      const pa = Number((a as HTMLElement).dataset.prio);
      const pb = Number((b as HTMLElement).dataset.prio);
      if (pa !== pb) return pb - pa;
      return (
        Number((b as HTMLElement).dataset.area) -
        Number((a as HTMLElement).dataset.area)
      );
    });

    for (const m of sorted) (m as HTMLElement).style.visibility = 'visible';
    const placed: DOMRect[] = [];
    for (const m of sorted) {
      const el = m as HTMLElement;
      const r = el.getBoundingClientRect();
      if (el.dataset.prio === '1') {
        placed.push(r);
        continue;
      }
      const overlaps = placed.some(
        (p) =>
          !(
            r.right + PAD < p.left ||
            r.left > p.right + PAD ||
            r.bottom + PAD < p.top ||
            r.top > p.bottom + PAD
          ),
      );
      if (overlaps) {
        el.style.visibility = 'hidden';
      } else {
        placed.push(r);
      }
    }
  }

  onBeforeUnmount(() => {
    emit('mapUnload');
  });

  watch(
    () => props.selectedIso,
    (iso) => {
      const map = mapRef.value;
      if (!map || !basemapSymbolLayerIds.length) return;
      const visibility = iso ? 'none' : 'visible';
      for (const id of basemapSymbolLayerIds) {
        if (map.getLayer(id)) {
          map.setLayoutProperty(id, 'visibility', visibility);
        }
      }
    },
  );

  return {
    fillSourceSpec,
    outlineSourceSpec,
    fillLayerSpec,
    outlineLayerSpec,
    countryOutlineLayer: COUNTRY_OUTLINE_LAYER,
    popupOptions,
    handleMapLoad,
    handleMarkerClick,
    handleMarkerShuffle,
  };
}
