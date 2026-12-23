import {
  createError,
  getQuery,
  getRequestHeader,
  readValidatedBody,
  useRuntimeConfig,
} from 'nuxt/server';
import { $fetch } from 'ofetch';

/**
 * Google Flood Forecasting API proxy
 *
 * Supports both GET (query param based) and POST (body based) endpoints.
 * POST endpoints: searchLatestFloodStatusByArea, gauges:searchGaugesByArea, significantEvents:search
 * GET endpoints: queryLatestFloodStatusByGaugeIds, gauges:queryGaugeForecasts, gaugeModels:batchGet
 *
 * The `serializedPolygons/{id}` resource is handled via GET with the ID in the endpoint string.
 */

/**
 * POST bodies are proxied verbatim to Google (the shape varies per endpoint),
 * so validation only asserts a plain JSON object before forwarding.
 */
function parseProxyBody(data: unknown): Record<string, unknown> {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw createError({
      status: 400,
      message: 'Request body must be a JSON object',
    });
  }
  return data as Record<string, unknown>;
}

export default defineEdgeCachedHandler(
  async (event) => {
    const config = useRuntimeConfig();
    const apiKey = config.googleFloodApiKey as string;

    if (!apiKey) {
      throw createError({
        status: 503,
        message:
          'Google Flood Forecasting API key not configured. Apply at developers.google.com/flood-forecasting',
      });
    }

    const query = getQuery(event);
    const endpoint = floodEndpoint(
      query.endpoint ?? 'significantEvents:search',
    );

    if (endpoint === null) {
      throw createError({
        status: 400,
        message: 'Unknown endpoint of the Flood Forecasting API',
      });
    }

    const apiUrl = `https://floodforecasting.googleapis.com/v1/${endpoint}`;

    if (FLOOD_POST_ENDPOINTS.has(endpoint)) {
      if (
        Number(getRequestHeader(event, 'content-length') ?? 0) >
        FLOOD_BODY_BYTES
      )
        throw createError({ status: 413, message: 'Body too large' });
      // Read JSON body from the incoming request for POST endpoints
      const body = await readValidatedBody(event, parseProxyBody).catch(
        (): Record<string, unknown> => ({}),
      );

      const data = await $fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        query: { key: apiKey },
        body,
      });

      return data;
    }

    // GET endpoint: only the parameters this endpoint takes go upstream.
    const data = await $fetch(apiUrl, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      query: {
        ...floodQuery(endpoint, query),
        key: apiKey,
      },
    });

    return data;
  },
  {
    maxAge: 60 * 15,
  },
);
