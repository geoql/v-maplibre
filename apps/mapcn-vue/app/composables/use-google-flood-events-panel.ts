import type { GoogleFloodEventsPanelProps } from '~/types/flood';

const PREVIEW_COUNT = 4;

/** Event list state of `examples/google-flood/EventsPanel.vue`. */
export function useGoogleFloodEventsPanel(props: GoogleFloodEventsPanelProps) {
  const showAll = ref(false);

  const visibleEvents = computed(() =>
    showAll.value ? props.events : props.events.slice(0, PREVIEW_COUNT),
  );

  const hasMore = computed(() => props.events.length > PREVIEW_COUNT);

  function formatPopulation(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
    return n.toString();
  }

  function formatArea(km2: number): string {
    return km2 >= 1000
      ? `${(km2 / 1000).toFixed(0)}K km²`
      : `${km2.toFixed(0)} km²`;
  }

  function formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
    });
  }

  function toggleShowAll(): void {
    showAll.value = !showAll.value;
  }

  return {
    showAll,
    previewCount: PREVIEW_COUNT,
    visibleEvents,
    hasMore,
    formatPopulation,
    formatArea,
    formatDate,
    toggleShowAll,
  };
}
