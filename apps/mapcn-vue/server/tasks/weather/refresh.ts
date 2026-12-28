import { defineTask } from 'nitro/task';
import type { WeatherDb } from '../../types/weather';

/**
 * Cron: asks the weather upstream for the next few points of the two grids
 * and stores the answers in D1 (see server/utils/weather.ts). The key is the
 * Worker secret NUXT_OPENWEATHERMAP_API_KEY; a scheduled run has no runtime
 * config, so it is read from the Worker environment.
 */
export default defineTask({
  meta: {
    name: 'weather:refresh',
    description: 'Refresh the weather points of the examples in D1',
  },
  async run({ context }) {
    const env = (
      context as {
        cloudflare?: {
          env?: { DB?: WeatherDb; NUXT_OPENWEATHERMAP_API_KEY?: string };
        };
      }
    ).cloudflare?.env;
    if (!env?.DB) return { result: 'skipped: no D1 binding' };
    const apiKey = env.NUXT_OPENWEATHERMAP_API_KEY;
    if (!apiKey) return { result: 'skipped: no weather API key' };
    const { tried, stored } = await refreshWeather(
      env.DB,
      (url) => fetch(url).then((response) => response.json()),
      apiKey,
      Date.now(),
    );
    return { result: `stored ${stored} of ${tried} points` };
  },
});
