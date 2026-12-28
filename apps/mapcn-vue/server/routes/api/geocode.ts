import { createError, getQuery } from 'nuxt/server';
import { $fetch } from 'ofetch';
import type { NominatimResponse } from '../../types/geocode';

export default defineEdgeCachedHandler(
  async (event) => {
    const query = getQuery(event);
    const place = latLon(query.lat, query.lon);

    if (place === null) {
      throw createError({
        status: 400,
        message: 'lat and lon must be numbers in range',
      });
    }

    const data = await $fetch<NominatimResponse>(
      'https://nominatim.openstreetmap.org/reverse',
      {
        query: { lat: place.lat, lon: place.lon, format: 'json', zoom: 16 },
        headers: {
          Accept: 'application/json',
          'User-Agent': 'mapcn-vue/1.0 (https://mapcn-vue.geoql.in)',
        },
      },
    );

    const name =
      data.name ||
      data.address?.amenity ||
      data.address?.tourism ||
      data.address?.shop ||
      data.address?.building ||
      data.address?.road ||
      data.address?.neighbourhood ||
      data.address?.suburb ||
      data.display_name?.split(',')[0] ||
      'Unknown location';

    return { name, address: data.address, displayName: data.display_name };
  },
  {
    maxAge: 60 * 60 * 24,
  },
);
