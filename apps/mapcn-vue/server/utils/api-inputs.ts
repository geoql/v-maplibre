import type { LatLon } from '~~/server/types/api-inputs';

/**
 * What the API routes accept from a request, as pure functions. A route
 * behind the API pass still serves anyone who holds a pass, so each input
 * that reaches a database or an upstream service has a hard bound here.
 */

/** Rows in one page of `/api/groundsource`. */
export const GROUNDSOURCE_PAGE = 500_000;
/** No table of this site has more rows than this. */
const GROUNDSOURCE_ROWS = 100_000_000;

/** Places in one Valhalla request (locations, or sources, or targets). */
const VALHALLA_PLACES = 25;
const VALHALLA_JSON_LENGTH = 8192;

/** The largest POST body `/api/flood-forecasting` forwards, in bytes. */
export const FLOOD_BODY_BYTES = 16 * 1024;
const FLOOD_VALUES = 50;
const FLOOD_VALUE_LENGTH = 200;

/** GET endpoints of the Flood Forecasting API and the parameters each takes. */
const FLOOD_GET_PARAMS: Readonly<Record<string, readonly string[]>> = {
  'floodStatus:queryLatestFloodStatusByGaugeIds': ['gaugeIds'],
  'gauges:queryGaugeForecasts': [
    'gaugeIds',
    'issuedTimeStart',
    'issuedTimeEnd',
  ],
  'gaugeModels:batchGet': ['names'],
};

/** POST endpoints of the Flood Forecasting API: the body goes through. */
export const FLOOD_POST_ENDPOINTS: ReadonlySet<string> = new Set([
  'floodStatus:searchLatestFloodStatusByArea',
  'gauges:searchGaugesByArea',
  'significantEvents:search',
]);

const FLOOD_POLYGON = /^serializedPolygons\/[A-Za-z0-9_-]{1,200}$/;

/**
 * The cursor of a `/api/groundsource` page, or null. Only the start of a
 * page is a cursor (0, 500000, 1000000 ...) and only one page size exists:
 * each other value would be a new read of the whole table and a new entry in
 * the edge cache. The row ids have no gaps, so the cursor a page returns is
 * always the start of the next page.
 */
export function groundsourceCursor(
  cursor: unknown,
  limit: unknown,
): number | null {
  if (limit !== undefined && limit !== String(GROUNDSOURCE_PAGE)) return null;
  if (cursor === undefined) return 0;
  if (typeof cursor !== 'string' || !/^\d{1,9}$/.test(cursor)) return null;
  const start = Number(cursor);
  if (start % GROUNDSOURCE_PAGE !== 0 || start > GROUNDSOURCE_ROWS) return null;
  return start;
}

function coordinate(value: unknown, limit: number): number | null {
  if (typeof value !== 'string' || !/^-?\d{1,3}(\.\d{1,12})?$/.test(value))
    return null;
  const number = Number(value);
  return Math.abs(number) <= limit ? number : null;
}

/**
 * A latitude and longitude from the query string, or null. Plain decimal
 * numbers in range only: the values go into the URL of an upstream request.
 */
export function latLon(lat: unknown, lon: unknown): LatLon | null {
  const latitude = coordinate(lat, 90);
  const longitude = coordinate(lon, 180);
  return latitude === null || longitude === null
    ? null
    : { lat: latitude, lon: longitude };
}

function placeCount(request: object, name: string): number {
  const places: unknown = Reflect.get(request, name);
  return Array.isArray(places) ? places.length : 0;
}

/**
 * The `json` of a Valhalla request as it arrived, or null: a JSON object of
 * bounded length with a bounded number of places. The routing service is a
 * free public server; a pass must not turn this site into a way to load it.
 */
export function valhallaJson(json: unknown): string | null {
  if (typeof json !== 'string' || json.length > VALHALLA_JSON_LENGTH)
    return null;
  let request: unknown;
  try {
    request = JSON.parse(json);
  } catch {
    return null;
  }
  if (typeof request !== 'object' || request === null || Array.isArray(request))
    return null;
  for (const name of ['locations', 'sources', 'targets'])
    if (placeCount(request, name) > VALHALLA_PLACES) return null;
  return json;
}

/**
 * An endpoint of the Flood Forecasting API that this site may call, or null.
 * The value becomes part of the upstream path, so it is one of a fixed list
 * or `serializedPolygons/<id>` with a plain id.
 */
export function floodEndpoint(endpoint: unknown): string | null {
  if (typeof endpoint !== 'string') return null;
  const known =
    FLOOD_POST_ENDPOINTS.has(endpoint) ||
    Object.hasOwn(FLOOD_GET_PARAMS, endpoint) ||
    FLOOD_POLYGON.test(endpoint);
  return known ? endpoint : null;
}

/**
 * The query of a GET request to the Flood Forecasting API: only the
 * parameters that the endpoint takes, at most 50 short values of each. The
 * API key is added by the route and can never come from here.
 */
export function floodQuery(
  endpoint: string,
  query: Readonly<Record<string, unknown>>,
): Record<string, string[]> {
  const kept: Record<string, string[]> = {};
  for (const name of FLOOD_GET_PARAMS[endpoint] ?? []) {
    const value = query[name];
    const values = (Array.isArray(value) ? value : [value])
      .filter((item): item is string => typeof item === 'string')
      .filter((item) => item !== '' && item.length <= FLOOD_VALUE_LENGTH)
      .slice(0, FLOOD_VALUES);
    if (values.length > 0) kept[name] = values;
  }
  return kept;
}
