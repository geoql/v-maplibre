import type { Position, Color } from '@deck.gl/core';
import type {
  ChokepointsLayersProps,
  ChokepointVesselPosition,
  StsEventDatum,
  LanePathDatum,
} from '~/types/maritime-chokepoints';

const COLOR_RANGE: Color[] = [
  [30, 100, 220],
  [60, 140, 230],
  [100, 170, 220],
  [200, 200, 80],
  [240, 160, 40],
  [220, 80, 30],
  [180, 30, 20],
];

export function useChokepointsLayers(props: ChokepointsLayersProps) {
  const lane = computed(() => [props.lanePath]);

  const pulse = computed(
    () => 0.5 + 0.5 * Math.sin((props.loopedTime / 120) * 2 * Math.PI),
  );

  const getStsColor = computed(() => {
    const alpha = Math.round(120 + 120 * pulse.value);
    return (d: unknown): Color =>
      (d as StsEventDatum).risk > 65
        ? [220, 50, 30, alpha]
        : [240, 180, 40, alpha];
  });

  const getStsLineColor = computed(() => {
    const alpha = Math.round(180 + 77 * pulse.value);
    return (d: unknown): Color =>
      (d as StsEventDatum).risk > 65
        ? [255, 80, 50, alpha]
        : [255, 200, 80, alpha];
  });

  function getVesselPosition(d: unknown): Position {
    const v = d as ChokepointVesselPosition;
    return [v.lng, v.lat];
  }

  function getStsPosition(d: unknown): Position {
    const v = d as StsEventDatum;
    return [v.lng, v.lat];
  }

  function getLanePath(d: unknown): Position[] {
    return (d as LanePathDatum).path;
  }

  function getStsText(d: unknown): string {
    return `${(d as StsEventDatum).risk}%`;
  }

  function getStsLabelPosition(d: unknown): Position {
    const v = d as StsEventDatum;
    return [v.lng, v.lat + 0.05];
  }

  return {
    colorRange: COLOR_RANGE,
    lane,
    getStsColor,
    getStsLineColor,
    getVesselPosition,
    getStsPosition,
    getLanePath,
    getStsText,
    getStsLabelPosition,
  };
}
