import { describe, expect, it } from 'vite-plus/test';
import {
  FLOOD_BODY_BYTES,
  GROUNDSOURCE_PAGE,
  floodEndpoint,
  floodQuery,
  groundsourceCursor,
  latLon,
  valhallaJson,
} from '../../server/utils/api-inputs';

describe('groundsourceCursor', () => {
  it('accepts the pages the example asks for', () => {
    expect(GROUNDSOURCE_PAGE).toBe(500_000);
    expect(groundsourceCursor(undefined, undefined)).toBe(0);
    expect(groundsourceCursor('0', '500000')).toBe(0);
    expect(groundsourceCursor('500000', '500000')).toBe(500_000);
    expect(groundsourceCursor('2500000', undefined)).toBe(2_500_000);
  });

  it('refuses a cursor that is not the start of a page: each one would be a new read of the table', () => {
    for (const cursor of ['1', '499999', '500001', '-500000', '5e5', 'abc', ''])
      expect(groundsourceCursor(cursor, undefined), cursor).toBeNull();
    expect(groundsourceCursor(['0', '500000'], undefined)).toBeNull();
    expect(groundsourceCursor('500000000000', undefined)).toBeNull();
    // A page start far past the end of the table.
    expect(groundsourceCursor('999500000', undefined)).toBeNull();
    expect(groundsourceCursor('100000000', undefined)).toBe(100_000_000);
  });

  it('refuses another page size', () => {
    for (const limit of ['1', '499999', '1000000', 'abc', ''])
      expect(groundsourceCursor('0', limit), limit).toBeNull();
  });
});

describe('latLon', () => {
  it('reads a pair of numbers in range', () => {
    expect(latLon('12.97', '77.59')).toEqual({ lat: 12.97, lon: 77.59 });
    expect(latLon('-90', '180')).toEqual({ lat: -90, lon: 180 });
    expect(latLon('0', '0')).toEqual({ lat: 0, lon: 0 });
  });

  it('refuses text that would add parameters to the upstream request', () => {
    expect(latLon('12.97&format=xml', '77.59')).toBeNull();
    expect(latLon('12.97', '77.59&email=x')).toBeNull();
    expect(latLon('12.97 ', '77.59')).toBeNull();
  });

  it('refuses a missing value, a value out of range and a list', () => {
    expect(latLon(undefined, '77.59')).toBeNull();
    expect(latLon('', '')).toBeNull();
    expect(latLon('91', '0')).toBeNull();
    expect(latLon('0', '181')).toBeNull();
    expect(latLon('NaN', '0')).toBeNull();
    expect(latLon('Infinity', '0')).toBeNull();
    expect(latLon(['1', '2'], '0')).toBeNull();
  });
});

describe('valhallaJson', () => {
  const route = JSON.stringify({
    locations: [
      { lat: 12.97, lon: 77.59 },
      { lat: 13.08, lon: 80.27 },
    ],
    costing: 'auto',
  });

  it('passes the request of a page through unchanged', () => {
    expect(valhallaJson(route)).toBe(route);
    const matrix = JSON.stringify({
      sources: [{ lat: 1, lon: 1 }],
      targets: [{ lat: 2, lon: 2 }],
    });
    expect(valhallaJson(matrix)).toBe(matrix);
  });

  it('refuses text that is not a JSON object', () => {
    for (const json of [undefined, '', 'route', '[1,2]', '"x"', '42', 'null'])
      expect(valhallaJson(json), String(json)).toBeNull();
    expect(valhallaJson([route, route])).toBeNull();
  });

  it('refuses a request that is too long or has too many places', () => {
    const many = (count: number) =>
      Array.from({ length: count }, (_, i) => ({ lat: i / 100, lon: 1 }));
    expect(
      valhallaJson(JSON.stringify({ locations: many(25) })),
    ).not.toBeNull();
    expect(valhallaJson(JSON.stringify({ locations: many(26) }))).toBeNull();
    expect(valhallaJson(JSON.stringify({ sources: many(26) }))).toBeNull();
    expect(valhallaJson(JSON.stringify({ targets: many(26) }))).toBeNull();
    expect(valhallaJson(JSON.stringify({ note: 'x'.repeat(8200) }))).toBeNull();
  });
});

describe('floodEndpoint', () => {
  it('accepts the endpoints the example uses', () => {
    for (const endpoint of [
      'floodStatus:searchLatestFloodStatusByArea',
      'floodStatus:queryLatestFloodStatusByGaugeIds',
      'gauges:searchGaugesByArea',
      'gauges:queryGaugeForecasts',
      'gaugeModels:batchGet',
      'significantEvents:search',
      'serializedPolygons/abc-DEF_123',
    ])
      expect(floodEndpoint(endpoint), endpoint).toBe(endpoint);
  });

  it('refuses a path that reaches another part of the upstream API', () => {
    for (const endpoint of [
      'serializedPolygons',
      'serializedPolygons/',
      'serializedPolygons/../gauges',
      'serializedPolygons/a/b',
      'serializedPolygons/a?key=x',
      'serializedPolygons/a%2Fb',
      'gauges',
      'gauges:queryGaugeForecasts/extra',
      '../v2/anything',
      '',
    ])
      expect(floodEndpoint(endpoint), endpoint).toBeNull();
    expect(floodEndpoint(undefined)).toBeNull();
    expect(floodEndpoint(['gauges:searchGaugesByArea'])).toBeNull();
  });
});

describe('floodQuery', () => {
  it('forwards only the parameters of the endpoint', () => {
    expect(
      floodQuery('gauges:queryGaugeForecasts', {
        endpoint: 'gauges:queryGaugeForecasts',
        gaugeIds: 'hybas_1',
        issuedTimeStart: '2026-12-07T00:00:00.000Z',
        issuedTimeEnd: '2026-12-13T00:00:00.000Z',
        key: 'another-key',
        alt: 'media',
        junk: '1',
      }),
    ).toEqual({
      gaugeIds: ['hybas_1'],
      issuedTimeStart: ['2026-12-07T00:00:00.000Z'],
      issuedTimeEnd: ['2026-12-13T00:00:00.000Z'],
    });
    expect(
      floodQuery('gaugeModels:batchGet', { names: ['a', 'b'], gaugeIds: 'x' }),
    ).toEqual({ names: ['a', 'b'] });
    expect(floodQuery('serializedPolygons/abc', { gaugeIds: 'x' })).toEqual({});
  });

  it('keeps at most 50 values of a parameter and drops long ones', () => {
    const ids = Array.from({ length: 60 }, (_, i) => `hybas_${i}`);
    const kept = floodQuery('floodStatus:queryLatestFloodStatusByGaugeIds', {
      gaugeIds: [...ids, 'x'.repeat(300)],
    });
    expect(kept.gaugeIds).toEqual(ids.slice(0, 50));
  });

  it('limits the size of a POST body', () => {
    expect(FLOOD_BODY_BYTES).toBe(16 * 1024);
  });
});
