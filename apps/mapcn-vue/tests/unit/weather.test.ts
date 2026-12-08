import { describe, expect, it } from 'vite-plus/test';
import type { WeatherDb, WeatherRow } from '../../server/types/weather';
import type { GrrrStatement } from '../../server/types/grrr';
import {
  WEATHER_BATCH,
  WEATHER_GRIDS,
  refreshWeather,
  nextWeatherPoints,
  parseObservation,
  weatherAnswer,
  weatherGridName,
  weatherPoints,
} from '../../server/utils/weather';

const row = (
  lat: number,
  lon: number,
  values: Partial<WeatherRow> = {},
): WeatherRow => ({
  lat,
  lon,
  temp_k: null,
  wind_speed: null,
  wind_deg: null,
  fetched_at: null,
  tried_at: 0,
  ...values,
});

describe('WEATHER_GRIDS', () => {
  // The grids the two examples used when the browser called the weather API
  // itself. The pictures must not change, so the points must not change.
  it('has the wind grid: every 20° of latitude and 30° of longitude', () => {
    const { wind } = WEATHER_GRIDS;
    expect(wind).toHaveLength(84);
    expect(wind[0]).toEqual({ lat: -60, lon: -180 });
    expect(wind[1]).toEqual({ lat: -60, lon: -150 });
    expect(wind[12]).toEqual({ lat: -40, lon: -180 });
    expect(wind.at(-1)).toEqual({ lat: 60, lon: 150 });
  });

  it('has the temperature grid: 10 by 10 from (-80, -180)', () => {
    const { temperature } = WEATHER_GRIDS;
    expect(temperature).toHaveLength(100);
    expect(temperature[0]).toEqual({ lat: -80, lon: -180 });
    expect(temperature[1]).toEqual({ lat: -80, lon: -144 });
    expect(temperature[10]).toEqual({ lat: -64, lon: -180 });
    expect(temperature.at(-1)).toEqual({ lat: 64, lon: 144 });
  });
});

describe('weatherPoints', () => {
  it('lists each point of the two grids once', () => {
    // 84 + 100, and the grids share (0, -180) and (0, 0).
    const points = weatherPoints();
    expect(points).toHaveLength(182);
    const keys = new Set(points.map(({ lat, lon }) => `${lat},${lon}`));
    expect(keys.size).toBe(182);
    expect(keys.has('0,0')).toBe(true);
    expect(keys.has('-80,-180')).toBe(true);
    expect(keys.has('60,150')).toBe(true);
  });
});

describe('parseObservation', () => {
  it('reads the temperature and the wind of a current weather answer', () => {
    const body = {
      coord: { lon: 30, lat: 20 },
      weather: [{ id: 800, main: 'Clear' }],
      main: { temp: 301.4, pressure: 1012, humidity: 21 },
      wind: { speed: 4.6, deg: 250 },
      cod: 200,
    };
    expect(parseObservation(body)).toEqual({
      tempK: 301.4,
      windSpeed: 4.6,
      windDeg: 250,
    });
  });

  it('keeps a calm point: no wind object means no wind values', () => {
    expect(parseObservation({ main: { temp: 280 }, cod: 200 })).toEqual({
      tempK: 280,
      windSpeed: null,
      windDeg: null,
    });
  });

  it('is null for an error answer of the upstream', () => {
    expect(
      parseObservation({ cod: 429, message: 'Your account is blocked' }),
    ).toBeNull();
    expect(parseObservation({ cod: '404', message: 'city not found' })).toBe(
      null,
    );
    expect(parseObservation({ cod: 401, message: 'Invalid API key' })).toBe(
      null,
    );
  });

  it('is null for a body that is not a weather answer', () => {
    expect(parseObservation(null)).toBeNull();
    expect(parseObservation('<html>')).toBeNull();
    expect(parseObservation({ main: { temp: 'warm' } })).toBeNull();
  });
});

describe('nextWeatherPoints', () => {
  const points = [
    { lat: 0, lon: 0 },
    { lat: 0, lon: 30 },
    { lat: 0, lon: 60 },
    { lat: 0, lon: 90 },
  ];

  it('takes the points that were never tried first, in grid order', () => {
    const rows = [row(0, 0, { tried_at: 500 })];
    expect(nextWeatherPoints(points, rows, 2)).toEqual([
      { lat: 0, lon: 30 },
      { lat: 0, lon: 60 },
    ]);
  });

  it('then takes the points that were tried the longest time ago', () => {
    const rows = [
      row(0, 0, { tried_at: 300 }),
      row(0, 30, { tried_at: 100 }),
      row(0, 60, { tried_at: 200 }),
    ];
    expect(nextWeatherPoints(points, rows, 3)).toEqual([
      { lat: 0, lon: 90 },
      { lat: 0, lon: 30 },
      { lat: 0, lon: 60 },
    ]);
  });

  it('never takes more than the limit', () => {
    expect(nextWeatherPoints(points, [], 3)).toHaveLength(3);
    expect(nextWeatherPoints(points, [], 10)).toHaveLength(4);
  });

  it('ignores a row of a point that is in no grid', () => {
    const rows = [row(45, 45, { tried_at: 1 })];
    expect(nextWeatherPoints(points, rows, 10)).toEqual(points);
  });
});

describe('weatherAnswer', () => {
  it('gives the wind grid in the shape the wind layer reads', () => {
    const rows = [
      row(-60, -180, { wind_speed: 7.5, wind_deg: 270, fetched_at: 1000 }),
      row(60, 150, { wind_speed: 2, wind_deg: 45, fetched_at: 3000 }),
      // No data yet, a calm point with no wind, and a point of the other grid.
      row(-40, -180),
      row(-20, -180, { temp_k: 290, fetched_at: 9000 }),
      row(-80, -180, { wind_speed: 9, wind_deg: 9, fetched_at: 9000 }),
    ];
    expect(weatherAnswer('wind', rows)).toEqual({
      grid: 'wind',
      updatedAt: 3000,
      points: [
        { coord: { lat: -60, lon: -180 }, wind: { speed: 7.5, deg: 270 } },
        { coord: { lat: 60, lon: 150 }, wind: { speed: 2, deg: 45 } },
      ],
    });
  });

  it('gives the temperature grid in degrees Celsius', () => {
    const rows = [
      row(-80, -180, { temp_k: 273.15, fetched_at: 2000 }),
      row(64, 144, { temp_k: 301.4, fetched_at: 1000 }),
      // No data yet, and a point of the other grid.
      row(-64, -180),
      row(60, 150, { temp_k: 300, fetched_at: 9000 }),
    ];
    const answer = weatherAnswer('temperature', rows);
    expect(answer.grid).toBe('temperature');
    expect(answer.updatedAt).toBe(2000);
    expect(answer.points).toHaveLength(2);
    expect(answer.points[0]).toEqual({ lat: -80, lon: -180, val: 0 });
    expect(answer.points[1]).toMatchObject({ lat: 64, lon: 144 });
    // 301.4 K is 28.25 °C.
    expect(answer.points[1]?.val).toBeCloseTo(28.25, 6);
  });

  it('has no points and no time before the first refresh', () => {
    expect(weatherAnswer('wind', [])).toEqual({
      grid: 'wind',
      updatedAt: null,
      points: [],
    });
  });
});

describe('weatherGridName', () => {
  it('accepts the two grids and nothing else', () => {
    expect(weatherGridName('wind')).toBe('wind');
    expect(weatherGridName('temperature')).toBe('temperature');
    expect(weatherGridName('rain')).toBeNull();
    expect(weatherGridName('')).toBeNull();
    expect(weatherGridName(undefined)).toBeNull();
    expect(weatherGridName(['wind'])).toBeNull();
    // A key of Object.prototype is not a grid.
    expect(weatherGridName('constructor')).toBeNull();
  });
});

/**
 * A D1 stand-in that keeps the rows of `weather_points` in memory. It reads
 * each statement by its first word and by the number of bound values, so it
 * does what SQLite does for the three statements of the refresh.
 */
class FakeWeatherDb implements WeatherDb {
  rows = new Map<string, WeatherRow>();
  batches = 0;

  prepare(query: string): GrrrStatement {
    return this.statement(query, []);
  }

  async batch(statements: GrrrStatement[]): Promise<unknown> {
    this.batches += 1;
    for (const statement of statements) await statement.run();
    return [];
  }

  private statement(query: string, values: unknown[]): GrrrStatement {
    return {
      bind: (...bound: unknown[]) => this.statement(query, bound),
      run: async () => {
        if (!query.startsWith('INSERT')) return;
        const [lat, lon, ...rest] = values as number[];
        const id = `${lat},${lon}`;
        if (rest.length === 1) {
          const old = this.rows.get(id) ?? row(lat ?? 0, lon ?? 0);
          this.rows.set(id, { ...old, tried_at: rest[0] ?? 0 });
          return;
        }
        const [temp_k, wind_speed, wind_deg, fetched_at, tried_at] = rest as (
          | number
          | null
        )[];
        this.rows.set(id, {
          lat: lat ?? 0,
          lon: lon ?? 0,
          temp_k: temp_k ?? null,
          wind_speed: wind_speed ?? null,
          wind_deg: wind_deg ?? null,
          fetched_at: fetched_at ?? null,
          tried_at: tried_at ?? 0,
        });
      },
      first: async () => null,
      all: async <T>() => ({ results: [...this.rows.values()] as T[] }),
    };
  }
}

const weatherBody = (temp: number) => ({
  main: { temp },
  wind: { speed: 3, deg: 90 },
  cod: 200,
});

describe('refreshWeather', () => {
  it('asks for one batch of points and stores each answer', async () => {
    const db = new FakeWeatherDb();
    const urls: string[] = [];
    const result = await refreshWeather(
      db,
      async (url) => {
        urls.push(url);
        return weatherBody(280);
      },
      'the-key',
      5000,
    );

    expect(result).toEqual({ tried: WEATHER_BATCH, stored: WEATHER_BATCH });
    expect(WEATHER_BATCH).toBe(40);
    expect(urls).toHaveLength(40);
    // The first point of the wind grid, with the key, in the default unit.
    expect(urls[0]).toBe(
      'https://api.openweathermap.org/data/2.5/weather?lat=-60&lon=-180&appid=the-key',
    );
    expect(db.rows.size).toBe(40);
    expect(db.rows.get('-60,-180')).toEqual({
      lat: -60,
      lon: -180,
      temp_k: 280,
      wind_speed: 3,
      wind_deg: 90,
      fetched_at: 5000,
      tried_at: 5000,
    });
    // One write to D1 for the run, not one for each point.
    expect(db.batches).toBe(1);
  });

  it('reaches every point of the two grids in 5 runs', async () => {
    const db = new FakeWeatherDb();
    const asked = new Set<string>();
    for (let run = 1; run <= 5; run += 1) {
      await refreshWeather(
        db,
        async (url) => {
          asked.add(url);
          return weatherBody(290);
        },
        'k',
        run * 1000,
      );
    }
    expect(asked.size).toBe(182);
    expect(db.rows.size).toBe(182);
    expect(weatherAnswer('wind', [...db.rows.values()]).points).toHaveLength(
      84,
    );
    expect(
      weatherAnswer('temperature', [...db.rows.values()]).points,
    ).toHaveLength(100);
  });

  it('keeps the old values of a point when its call fails', async () => {
    const db = new FakeWeatherDb();
    for (let run = 1; run <= 5; run += 1) {
      await refreshWeather(db, async () => weatherBody(290), 'k', run * 1000);
    }
    // Run 5 took the 22 points that were left and the 18 oldest ones again.
    // So point 19 of the line, (-40, 0), still has its data of run 1 and is
    // the first point of run 6. In run 6 the upstream refuses each call.
    expect(db.rows.get('-40,0')).toMatchObject({ fetched_at: 1000 });
    const urls: string[] = [];
    const refused = await refreshWeather(
      db,
      async (url) => {
        urls.push(url);
        return { cod: 429, message: 'Your account is blocked' };
      },
      'k',
      6000,
    );
    expect(refused).toEqual({ tried: 40, stored: 0 });
    expect(urls[0]).toContain('lat=-40&lon=0&');
    expect(db.rows.get('-40,0')).toEqual({
      lat: -40,
      lon: 0,
      temp_k: 290,
      wind_speed: 3,
      wind_deg: 90,
      fetched_at: 1000,
      tried_at: 6000,
    });

    // Run 7 does not ask for the same 40 again: the line moves on. This
    // time each call fails with no answer at all.
    const next: string[] = [];
    const failed = await refreshWeather(
      db,
      async (url) => {
        next.push(url);
        throw new Error('network');
      },
      'k',
      7000,
    );
    expect(failed).toEqual({ tried: 40, stored: 0 });
    expect(next.filter((url) => urls.includes(url))).toEqual([]);
    expect(db.rows.get('-40,0')).toMatchObject({ temp_k: 290, tried_at: 6000 });
  });
});
