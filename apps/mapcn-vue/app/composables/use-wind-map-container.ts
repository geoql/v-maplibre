import type { GradientLegendItem } from '@geoql/v-maplibre';

const LEGEND_ITEMS: GradientLegendItem[] = [
  {
    min: 0,
    max: 30,
    minLabel: '0 m/s',
    maxLabel: '30 m/s',
    colors: ['#3b82bd', '#abdda4', '#fee08b', '#f46d43', '#d53e4f'],
  },
];

/** Map options and legend of `examples/wind/MapContainer.vue`. */
export function useWindMapContainer() {
  const mapId = useId();
  const { mapStyle } = useMapStyle();

  const mapOptions = computed(() => ({
    container: `wind-example-${mapId}`,
    style: mapStyle.value,
    center: [0, 30] as [number, number],
    zoom: 1.5,
    minZoom: 0,
  }));

  return { mapStyle, mapOptions, legendItems: LEGEND_ITEMS };
}
