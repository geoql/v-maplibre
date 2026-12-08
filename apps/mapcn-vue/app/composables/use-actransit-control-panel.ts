import type { ActransitControlPanelProps } from '~/types/actransit';

/** Route-filter model of `examples/actransit/ControlPanel.vue`. */
export function useActransitControlPanel(
  props: ActransitControlPanelProps,
  emit: (event: 'update:routeFilter', value: string) => void,
) {
  const filterValue = computed({
    get: () => props.routeFilter,
    set: (value: string) => emit('update:routeFilter', value),
  });

  return { filterValue };
}
