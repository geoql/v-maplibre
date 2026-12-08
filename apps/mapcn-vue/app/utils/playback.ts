/** Speeds of a playback control, as multiples of real time. */
export const PLAYBACK_SPEED_OPTIONS = [0.5, 1, 2, 4];

/** Formats a duration in seconds as `m:ss`. */
export function formatMinutesSeconds(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
