import type {
  BattlefieldUnit,
  ElevatedPath,
  ElevatedPosition,
} from '~/types/defense-terrain';

const UNITS_MAP: Record<string, BattlefieldUnit> = {
  alpha: {
    id: 'alpha',
    callsign: 'Alpha',
    type: 'infantry',
    color: [30, 144, 255],
    strength: 120,
  },
  bravo: {
    id: 'bravo',
    callsign: 'Bravo',
    type: 'infantry',
    color: [65, 170, 255],
    strength: 95,
  },
  charlie: {
    id: 'charlie',
    callsign: 'Charlie',
    type: 'armor',
    color: [255, 165, 0],
    strength: 14,
  },
  delta: {
    id: 'delta',
    callsign: 'Delta',
    type: 'armor',
    color: [255, 200, 60],
    strength: 12,
  },
  echo: {
    id: 'echo',
    callsign: 'Echo',
    type: 'patrol',
    color: [0, 200, 100],
    strength: 30,
  },
  foxtrot: {
    id: 'foxtrot',
    callsign: 'Foxtrot',
    type: 'recon',
    color: [180, 100, 255],
    strength: 8,
  },
};

export function useBattlefieldLayers() {
  // One TripsLayer for all units (not one per unit): the overlay redraws the
  // whole deck synchronously on every map render, so six trail layers meant
  // six times the draw cost per camera frame. A single layer renders all
  // trails in one pass and keeps zooming usable.
  const getPath = (d: ElevatedPath): [number, number, number][] => d.path;
  const getTimestamps = (d: ElevatedPath): number[] => d.timestamps;
  const getPathColor = (d: ElevatedPath): [number, number, number] =>
    UNITS_MAP[d.unitId]?.color ?? [255, 255, 255];
  const getPositionCoords = (d: ElevatedPosition): [number, number, number] => [
    d.lng,
    d.lat,
    d.z,
  ];
  // Labels get a clearance above the terrain surface: anchored at the exact
  // exaggerated elevation they sit flush on the mesh and visually merge with
  // the hillside at high pitch (unreadable against the relief). 60m clears
  // local variation while staying anchored to the unit.
  const getLabelPositionCoords = (
    d: ElevatedPosition,
  ): [number, number, number] => [d.lng, d.lat, d.z + 60];
  const getPositionColor = (d: ElevatedPosition): [number, number, number] =>
    UNITS_MAP[d.unitId]?.color ?? [255, 255, 255];
  const getCallsign = (d: ElevatedPosition): string =>
    UNITS_MAP[d.unitId]?.callsign ?? '';

  return {
    getPath,
    getTimestamps,
    getPathColor,
    getPositionCoords,
    getLabelPositionCoords,
    getPositionColor,
    getCallsign,
  };
}
