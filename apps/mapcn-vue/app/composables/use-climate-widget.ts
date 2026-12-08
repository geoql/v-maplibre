import type { ClimateWidgetProps } from '~/types/climate';
import {
  KOPPEN_CLASSES,
  pickTextColor,
  formatPct,
} from '~/composables/use-koppen-classes';

/** Treemap cell layout of `examples/climate/Widget.vue`. */
export function useClimateWidget(props: ClimateWidgetProps) {
  // Stable per-cell style/title objects so the v-for does not allocate on re-render
  const treemapItems = computed(() =>
    props.treemapCells.map((cell) => {
      const meta = KOPPEN_CLASSES[cell.klass];
      return {
        ...cell,
        cellClass: cell.tiny ? 'items-center justify-center p-0' : '',
        cellStyle: {
          left: `${cell.x}px`,
          top: `${cell.y}px`,
          width: `${Math.max(0, cell.w - 2)}px`,
          height: `${Math.max(0, cell.h - 2)}px`,
          background: meta?.color ?? '#ccc',
          color: pickTextColor(meta?.color ?? 'rgb(200,200,200)'),
        },
        title: `${meta?.symbol} · ${meta?.name} · ${formatPct(cell.fraction)}%`,
      };
    }),
  );

  const containerStyle = computed(() => ({
    width: `${props.containerW}px`,
    height: `${props.containerH}px`,
  }));

  return { treemapItems, containerStyle };
}
