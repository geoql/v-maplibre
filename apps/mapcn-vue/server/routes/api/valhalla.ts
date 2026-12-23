import { createError, getQuery } from 'nuxt/server';
import { $fetch } from 'ofetch';

export default defineEdgeCachedHandler(
  async (event) => {
    const query = getQuery(event);
    const json = valhallaJson(query.json);
    const endpoint = (query.endpoint as string) || 'route';

    if (json === null) {
      throw createError({
        status: 400,
        message:
          'The json parameter must be a JSON object of at most 8192 characters and 25 places',
      });
    }

    const validEndpoints = [
      'route',
      'optimized_route',
      'isochrone',
      'sources_to_targets',
    ];
    if (!validEndpoints.includes(endpoint)) {
      throw createError({
        status: 400,
        message: `Invalid endpoint. Supported: ${validEndpoints.join(', ')}`,
      });
    }

    const data = await $fetch(
      `https://valhalla1.openstreetmap.de/${endpoint}?json=${encodeURIComponent(json)}`,
      {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'mapcn-vue/1.0',
        },
      },
    );

    return data;
  },
  {
    maxAge: 60 * 60,
  },
);
