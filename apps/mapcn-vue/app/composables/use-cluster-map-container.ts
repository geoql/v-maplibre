import type { CategoryLegendItem } from '@geoql/v-maplibre';

// The maps.guru style only ships the Noto Sans family, and its glyph server
// (https://tiles.maps.guru/fonts/{fontstack}/{range}.pbf) only serves those
// stacks. The layer wrapper's Mapbox default ("DIN Offc Pro Medium",
// "Arial Unicode MS Bold") 404s against it, so the cluster count labels
// never render. Keep this in sync with the fonts the style's own symbol
// layers use.
//
// The whole text-paint object is passed: the wrapper's prop default is
// REPLACED (not merged) by a partial object, which would leave the text
// colour and size undefined.
const CLUSTER_TEXT_PAINT = {
  color: '#ffffff',
  font: ['Noto Sans Medium'],
  size: 12,
};

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'small', label: '1–10 points', color: '#10b981' },
  { value: 'medium', label: '11–50 points', color: '#059669' },
  { value: 'large', label: '50+ points', color: '#047857' },
  { value: 'single', label: 'Single point', color: '#10b981' },
];

/** Map options and legend of `examples/cluster/MapContainer.vue`. */
export function useClusterMapContainer() {
  const mapId = useId();
  const { mapStyle } = useMapStyle();

  const mapOptions = computed(() => ({
    container: `cluster-example-${mapId}`,
    style: mapStyle.value,
    center: [-74.006, 40.7128] as [number, number],
    zoom: 10,
  }));

  return {
    mapStyle,
    mapOptions,
    legendItems: LEGEND_ITEMS,
    clusterTextPaint: CLUSTER_TEXT_PAINT,
  };
}
