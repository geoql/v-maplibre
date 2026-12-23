import { createError, getQuery, type RequestEvent } from 'nuxt/server';
import type {
  TemperatureGridResponse,
  WeatherGridName,
  WindGridResponse,
} from '../../types/weather';

/** The scheduled task runs every 10 minutes, so the answer is that old at most. */
const CACHE_SECONDS = 600;

function gridOf(event: RequestEvent): WeatherGridName {
  const name = weatherGridName(getQuery(event).grid);
  if (name === null) {
    throw createError({
      status: 400,
      message: 'grid must be "wind" or "temperature"',
    });
  }
  return name;
}

/**
 * The weather of a fixed grid of points, for the Wind (`grid=wind`) and
 * Interpolate Heatmap (`grid=temperature`) examples. It reads the D1 table
 * that the scheduled task `weather:refresh` fills (server/utils/weather.ts)
 * and never calls the upstream. Until the first points are stored it answers
 * 503, which the edge cache does not keep.
 */
export default defineEdgeCachedHandler(
  async (event): Promise<WindGridResponse | TemperatureGridResponse> => {
    const name = gridOf(event);
    const db = workerEnv(event)?.DB;
    if (!db) {
      throw createError({
        status: 503,
        message: 'Weather data is not available here',
      });
    }
    const answer = weatherAnswer(name, await weatherRows(db));
    if (answer.points.length === 0) {
      throw createError({
        status: 503,
        message: 'Weather data is loading',
      });
    }
    return answer;
  },
  {
    maxAge: CACHE_SECONDS,
    key: (event) => `/api/weather?grid=${gridOf(event)}`,
  },
);
