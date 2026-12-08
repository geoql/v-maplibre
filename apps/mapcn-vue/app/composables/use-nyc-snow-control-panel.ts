import type { NYCBorough, NycSnowControlPanelProps } from '~/types/nyc-snow';
import { BOROUGH_MAP } from '~/types/nyc-snow';

/** Borough list and labels of `examples/nyc-snow/ControlPanel.vue`. */
export function useNycSnowControlPanel(props: NycSnowControlPanelProps) {
  const boroughEntries = Object.entries(BOROUGH_MAP) as [
    NYCBorough,
    (typeof BOROUGH_MAP)[NYCBorough],
  ][];

  const snowfallLabel = computed(() => {
    const rate = props.snowfallRate;
    return `${rate.toFixed(1)} in/hr`;
  });

  function getBoroughLabel(code: NYCBorough): string {
    return BOROUGH_MAP[code]?.name ?? code;
  }

  return { boroughEntries, snowfallLabel, getBoroughLabel };
}
