import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { GrrrBasin, GrrrBasinMapProps } from '~/types/grrr';

const NO_SELECTION: GrrrBasin[] = [];

/** Map options, legend and deck.gl accessors of `examples/grrr/BasinMap.vue`. */
export function useGrrrBasinMap(props: GrrrBasinMapProps) {
  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `grrr-map-${mapId}`,
    style: mapStyle.value,
    center: [30, 22] as [number, number],
    zoom: 1.6,
  }));

  const selectedData = computed(() =>
    props.selected ? [props.selected] : NO_SELECTION,
  );

  const legendItems: CategoryLegendItem[] = GRRR_FLOW_CLASSES.map((c) => ({
    value: c.min,
    label: c.label,
    color: `rgb(${c.rgb.join(' ')})`,
  }));

  function getPosition(d: unknown): [number, number] {
    return (d as GrrrBasin).position;
  }

  function getFillColor(d: unknown): [number, number, number, number] {
    return grrrFlowColor((d as GrrrBasin).rp2);
  }

  function getRadius(d: unknown): number {
    return grrrFlowRadius((d as GrrrBasin).rp2);
  }

  return {
    mapStyle,
    mapOptions,
    selectedData,
    legendItems,
    getPosition,
    getFillColor,
    getRadius,
  };
}
