import type { Ref } from 'vue';
import type { GrrrAnnualPeaksChartProps } from '~/types/grrr';

const WIDTH = 280;
const HEIGHT = 110;

const FILL: Record<string, string> = {
  rp100: 'fill-destructive',
  rp20: 'fill-destructive',
  rp5: 'fill-warning',
  rp2: 'fill-primary',
};

/** Bar and level-line geometry of `examples/grrr/AnnualPeaksChart.vue`. */
export function useGrrrAnnualPeaksChart(
  props: GrrrAnnualPeaksChartProps,
  year: Ref<number | null>,
) {
  const yMax = computed(
    () => Math.max(props.basin.rp100, ...props.peaks.map((p) => p.peak)) * 1.05,
  );

  function y(value: number): number {
    return HEIGHT - (value / yMax.value) * HEIGHT;
  }

  const bars = computed(() => {
    const step = WIDTH / Math.max(props.peaks.length, 1);
    return props.peaks.map((p, i) => ({
      year: p.year,
      x: i * step + step * 0.15,
      width: step * 0.7,
      y: y(p.peak),
      height: HEIGHT - y(p.peak),
      classes: [
        p.reached ? FILL[p.reached] : 'fill-muted-foreground/40',
        p.year === year.value ? 'stroke-foreground' : '',
      ],
      title: `${p.year}: ${Math.round(p.peak).toLocaleString('en-US')} m³/s`,
    }));
  });

  const lines = computed(() =>
    (['rp2', 'rp20', 'rp100'] as const).map((key) => ({
      key,
      label: key.replace('rp', '') + '-yr',
      y: y(props.basin[key]),
    })),
  );

  return { width: WIDTH, height: HEIGHT, bars, lines };
}
