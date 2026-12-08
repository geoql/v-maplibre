import type {
  GoogleFloodSeverity,
  GoogleFloodStatusPanelProps,
} from '~/types/flood';

const SEVERITY_ORDER: GoogleFloodSeverity[] = [
  'EXTREME',
  'SEVERE',
  'ABOVE_NORMAL',
  'NO_FLOODING',
  'UNKNOWN',
  'FLOOD_SEVERITY_UNSPECIFIED',
];

/** Severity counts of `examples/google-flood/StatusPanel.vue`. */
export function useGoogleFloodStatusPanel(props: GoogleFloodStatusPanelProps) {
  const counts = computed(() => {
    const map = new Map<GoogleFloodSeverity, number>();
    for (const m of props.markers) {
      map.set(m.severity, (map.get(m.severity) ?? 0) + 1);
    }
    return map;
  });

  const activeSeverities = computed(() =>
    SEVERITY_ORDER.filter((s) => (counts.value.get(s) ?? 0) > 0),
  );

  const lastFetchLabel = computed(() => {
    if (!props.lastFetch) return null;
    return props.lastFetch.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  });

  return { counts, activeSeverities, lastFetchLabel };
}
