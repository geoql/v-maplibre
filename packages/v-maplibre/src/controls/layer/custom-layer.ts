import type { Map } from 'maplibre-gl';

/** `true` when `layerId` is a MapLibre custom layer (`type: 'custom'`). */
export function isCustomLayer(map: Map | null, layerId: string): boolean {
  return map?.getLayer(layerId)?.type === 'custom';
}

/**
 * Returns a function that warns once per layer (per control instance) that a
 * custom layer's opacity needs an adapter: MapLibre has no opacity paint
 * property for custom layers.
 */
export function createCustomOpacityWarning(
  scope: string,
): (layerId: string) => void {
  const warned = new Set<string>();
  return (layerId) => {
    if (warned.has(layerId)) return;
    warned.add(layerId);
    console.warn(
      `[${scope}] "${layerId}" is a custom layer: MapLibre cannot set its opacity. Pass adapter.setOpacity to apply it; the opacity-change event still fires.`,
    );
  };
}
