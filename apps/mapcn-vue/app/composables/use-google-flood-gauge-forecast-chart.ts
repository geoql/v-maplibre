import type {
  GoogleFloodGaugeForecastChartProps,
  GoogleFloodSeverity,
} from '~/types/flood';

const SEVERITY_BAR_COLORS: Record<GoogleFloodSeverity, string> = {
  FLOOD_SEVERITY_UNSPECIFIED: '#64748b',
  UNKNOWN: '#94a3b8',
  NO_FLOODING: '#22c55e',
  ABOVE_NORMAL: '#eab308',
  SEVERE: '#f97316',
  EXTREME: '#dc2626',
};

/** Forecast bar data of `examples/google-flood/GaugeForecastChart.vue`. */
export function useGoogleFloodGaugeForecastChart(
  props: GoogleFloodGaugeForecastChartProps,
) {
  const intervals = computed(() => {
    if (!props.forecast?.forecastSummary?.forecastTimeIntervalSummaries)
      return [];
    return props.forecast.forecastSummary.forecastTimeIntervalSummaries.map(
      (s) => ({
        startTime: s.forecastInterval.startTime,
        severity: s.severity,
        barStyle: {
          backgroundColor: SEVERITY_BAR_COLORS[s.severity] ?? '#94a3b8',
          height: '28px',
        },
        label: new Date(s.forecastInterval.startTime).toLocaleDateString([], {
          month: 'short',
          day: 'numeric',
        }),
      }),
    );
  });

  const overallSeverity = computed(
    () => props.forecast?.forecastSummary?.severity ?? 'NO_FLOODING',
  );

  const forecastIssuedTime = computed(() => {
    if (!props.forecast?.issuedTime) return '';
    return new Date(props.forecast.issuedTime).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  });

  const forecastRangeLabel = computed(() => {
    const ranges = props.forecast?.forecastRanges ?? [];
    const first = ranges[0];
    const last = ranges[ranges.length - 1];
    if (ranges.length < 2 || !first || !last) return '';
    const start = new Date(first.forecastStartTime);
    const end = new Date(last.forecastEndTime);
    const fmt = (d: Date) =>
      d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    return `${fmt(start)} – ${fmt(end)}`;
  });

  return {
    intervals,
    overallSeverity,
    forecastIssuedTime,
    forecastRangeLabel,
  };
}
