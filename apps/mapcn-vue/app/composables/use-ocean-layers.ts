import type { Position, Color } from '@deck.gl/core';
import type {
  OceanGridCell,
  OceanLayersProps,
  OceanLegendLabel,
  TripStreamline,
} from '~/types/maritime-ocean';
import { sstToColor } from '~/composables/use-maritime-ocean';

const LEGEND_LABELS: OceanLegendLabel[] = [
  { position: [60.5, 5.2], text: '22°C' },
  { position: [65.5, 5.2], text: '24°C' },
  { position: [70.5, 5.2], text: '27°C' },
  { position: [75.5, 5.2], text: '30°C' },
  { position: [78.0, 5.2], text: '32°C' },
];

export function useOceanLayers(props: OceanLayersProps) {
  function getSstPosition(d: unknown): Position {
    const cell = d as OceanGridCell;
    return [cell.lng, cell.lat];
  }

  function getSstColor(d: unknown): Color {
    return sstToColor((d as OceanGridCell).sst);
  }

  function getTripPath(d: unknown): Position[] {
    return (d as TripStreamline).path;
  }

  function getTripTimestamps(d: unknown): number[] {
    return (d as TripStreamline).timestamps;
  }

  function getTripColor(d: unknown): Color {
    const trip = d as TripStreamline;
    const idx = Number.parseInt(trip.shipId.replace('current-', ''), 10);
    const sample = props.currentSamples[idx];
    if (!sample) return [0, 200, 255];
    const t = Math.min(sample.speed / 25, 1);
    return [
      Math.round(t * 255),
      Math.round(220 + (30 - 220) * t),
      Math.round(100 + (255 - 100) * t),
    ];
  }

  function getLabelPosition(d: OceanLegendLabel): Position {
    return d.position;
  }

  function getLabelText(d: OceanLegendLabel): string {
    return d.text;
  }

  return {
    legendLabels: LEGEND_LABELS,
    getSstPosition,
    getSstColor,
    getTripPath,
    getTripTimestamps,
    getTripColor,
    getLabelPosition,
    getLabelText,
  };
}
