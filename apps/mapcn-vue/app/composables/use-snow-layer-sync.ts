import type { Map as MaplibreMap } from 'maplibre-gl';
import type { MaplibreSnowLayer } from '@geoql/maplibre-gl-snow';
import type { ShallowRef } from 'vue';

export function useSnowLayerSync(
  mapRef: ShallowRef<MaplibreMap | null>,
  snowLayer: ShallowRef<MaplibreSnowLayer | null>,
) {
  // Continuous: update flake size only (cheap, no particle rebuild)
  function updateSize(): void {
    const map = mapRef.value;
    const layer = snowLayer.value;
    if (!map || !layer) return;
    const zoom = map.getZoom();
    const zoomFactor = Math.max(0, Math.min(1, (zoom - 8) / 7));
    layer.setFlakeSize(1.5 + zoomFactor * 1.5); // 1.5px at z8, 3px at z15
  }

  // On animation end: update density (triggers particle rebuild) + size
  function update(): void {
    const map = mapRef.value;
    const layer = snowLayer.value;
    if (!map || !layer) return;
    const zoom = map.getZoom();
    const zoomFactor = Math.max(0, Math.min(1, (zoom - 8) / 7));
    layer.setDensity(0.25 + zoomFactor * 0.25); // 0.25 at z8, 0.5 at z15
    layer.setFlakeSize(1.5 + zoomFactor * 1.5);
  }

  function start(): void {
    const map = mapRef.value;
    if (!map) return;
    // Continuous events: just resize flakes (no expensive rebuild)
    map.on('zoom', updateSize);
    map.on('pitch', updateSize);
    // Animation-end events: also update density (may rebuild particles)
    map.on('zoomend', update);
    map.on('pitchend', update);
    update();
  }

  function stop(): void {
    mapRef.value?.off('zoom', updateSize);
    mapRef.value?.off('pitch', updateSize);
    mapRef.value?.off('zoomend', update);
    mapRef.value?.off('pitchend', update);
  }

  return { start, stop };
}
