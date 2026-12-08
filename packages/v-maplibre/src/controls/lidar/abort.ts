/**
 * Whether a rejected point cloud load was cancelled, not failed.
 * maplibre-gl-lidar rejects a load with an `AbortError` when the control is
 * removed from the map before the load ends. Up to 0.21 that was a
 * `DOMException`; from 0.22 it is a plain `Error` with the name `AbortError`.
 * The name is the contract, so only the name is checked.
 */
export function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    Reflect.get(error, 'name') === 'AbortError'
  );
}
