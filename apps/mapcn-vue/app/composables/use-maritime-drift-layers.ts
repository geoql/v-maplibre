import type { Position, Color } from '@deck.gl/core';
import type {
  DriftLayersProps,
  ParticlePositionDatum,
  ProbabilityHullDatum,
  DriftTripDatum,
  VectorDatum,
} from '~/types/maritime-drift';

export function useMaritimeDriftLayers(props: () => DriftLayersProps) {
  const isSar = computed(() => props().mode === 'sar');

  const loopedTime = computed(() => {
    const ts = props().tripData[0]?.timestamps;
    const max = ts && ts.length > 0 ? ts[ts.length - 1]! : 1;
    return props().currentTime * max;
  });

  const hull = computed(() => [props().probabilityHull]);
  const hullFill = computed<Color>(() =>
    isSar.value ? [255, 191, 0, 35] : [40, 20, 10, 40],
  );
  const hullLine = computed<Color>(() =>
    isSar.value ? [255, 191, 0, 120] : [80, 50, 20, 100],
  );
  const trailColor = computed<Color>(() =>
    isSar.value ? [255, 191, 0, 160] : [60, 40, 20, 120],
  );
  const particleColor = computed<Color>(() =>
    isSar.value ? [255, 191, 0, 200] : [40, 20, 10, 200],
  );
  const particleRadius = computed(() => (isSar.value ? 5 : 8));

  const datumData = computed(() => [
    { position: [props().datumLng, props().datumLat] as Position },
  ]);

  const heatColorRange = computed<Color[]>(() =>
    isSar.value
      ? [
          [255, 255, 178],
          [255, 200, 0],
          [255, 140, 0],
          [255, 60, 0],
        ]
      : [
          [80, 60, 40],
          [60, 40, 20],
          [30, 20, 10],
        ],
  );

  function getHullPolygon(d: unknown): Position[] {
    return (d as ProbabilityHullDatum).polygon;
  }

  function getTripPath(d: unknown): Position[] {
    return (d as DriftTripDatum).path;
  }

  function getTripTimestamps(d: unknown): number[] {
    return (d as DriftTripDatum).timestamps;
  }

  function getParticlePosition(d: unknown): Position {
    const p = d as ParticlePositionDatum;
    return [p.lng, p.lat];
  }

  function getDatumPosition(d: unknown): Position {
    return (d as { position: Position }).position;
  }

  function getVectorPath(d: unknown): Position[] {
    const v = d as VectorDatum;
    const lengthKm = Math.min(v.magnitude * 2, 80);
    const rad = (v.angleDeg * Math.PI) / 180;
    const cosLat = Math.cos((v.position[1] * Math.PI) / 180);
    const dLng = (lengthKm * Math.sin(rad)) / (111.32 * cosLat);
    const dLat = (lengthKm * Math.cos(rad)) / 111.32;
    return [
      [v.position[0], v.position[1]],
      [v.position[0] + dLng, v.position[1] + dLat],
    ];
  }

  function getVectorColor(d: unknown): Color {
    return (d as VectorDatum).label === 'Current'
      ? [0, 180, 255, 220]
      : [230, 230, 235, 210];
  }

  return {
    loopedTime,
    hull,
    hullFill,
    hullLine,
    trailColor,
    particleColor,
    particleRadius,
    datumData,
    heatColorRange,
    getHullPolygon,
    getTripPath,
    getTripTimestamps,
    getParticlePosition,
    getDatumPosition,
    getVectorPath,
    getVectorColor,
  };
}
