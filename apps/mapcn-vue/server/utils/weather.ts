import type {
  TemperatureGridResponse,
  WeatherDb,
  WeatherFetchJson,
  WeatherGridName,
  WeatherObservation,
  WeatherPoint,
  WeatherRefreshResult,
  WeatherRow,
  WindGridResponse,
} from '../types/weather';

/**
 * Weather for the Wind and Interpolate Heatmap examples.
 *
 * The browser used to call the weather API itself: 84 or 100 calls for each
 * page load, with a key in the page. The free plan of the upstream allows 60
 * calls a minute, so a few visitors spent it and the examples drew nothing.
 *
 * Now the scheduled task `weather:refresh` asks the upstream for a few points
 * on each run and keeps the answers in D1 (table `weather_points`). The route
 * `/api/weather` only reads that table. A visitor never causes a call to the
 * upstream, and the key stays on the server.
 */

/**
 * Points one run asks for. Below the 60 calls a minute of the upstream's free
 * plan, and below the 50 subrequests one Worker run can make on the Workers
 * Free plan. The 182 points take 5 runs, so each point is 50 minutes old at
 * most.
 */
export const WEATHER_BATCH = 40;

function grid(
  lats: readonly number[],
  lons: readonly number[],
): WeatherPoint[] {
  return lats.flatMap((lat) => lons.map((lon) => ({ lat, lon })));
}

function steps(start: number, step: number, count: number): number[] {
  return Array.from({ length: count }, (_, index) => start + index * step);
}

/** The points of each grid, in the order the examples always used. */
export const WEATHER_GRIDS: Readonly<
  Record<WeatherGridName, readonly WeatherPoint[]>
> = {
  // Every 20° from 60°S to 60°N, every 30° of longitude.
  wind: grid(steps(-60, 20, 7), steps(-180, 30, 12)),
  // 10 by 10 from (-80, -180): 16° of latitude, 36° of longitude.
  temperature: grid(steps(-80, 16, 10), steps(-180, 36, 10)),
};

const key = ({ lat, lon }: WeatherPoint): string => `${lat},${lon}`;

/** Each point of the two grids, once. */
export function weatherPoints(): WeatherPoint[] {
  const seen = new Map<string, WeatherPoint>();
  for (const point of [...WEATHER_GRIDS.wind, ...WEATHER_GRIDS.temperature]) {
    if (!seen.has(key(point))) seen.set(key(point), point);
  }
  return [...seen.values()];
}

/** The grid a `grid` query parameter names, or null. */
export function weatherGridName(value: unknown): WeatherGridName | null {
  return value === 'wind' || value === 'temperature' ? value : null;
}

function numberAt(value: unknown, field: string): number | null {
  if (typeof value !== 'object' || value === null) return null;
  const found: unknown = Reflect.get(value, field);
  return typeof found === 'number' && Number.isFinite(found) ? found : null;
}

/**
 * The values of a current-weather answer, or null when the body is an error
 * answer (the upstream sends `{ cod: 429, message }` and the like) or is not
 * a weather answer at all.
 */
export function parseObservation(body: unknown): WeatherObservation | null {
  if (typeof body !== 'object' || body === null) return null;
  const tempK = numberAt(Reflect.get(body, 'main'), 'temp');
  if (tempK === null) return null;
  const wind: unknown = Reflect.get(body, 'wind');
  return {
    tempK,
    windSpeed: numberAt(wind, 'speed'),
    windDeg: numberAt(wind, 'deg'),
  };
}

/**
 * The points the next run asks for: first the ones that were never tried, in
 * grid order, then the ones that were tried the longest time ago. A point
 * whose call fails goes to the end of the line like any other, so one bad
 * point cannot hold up the rest.
 */
export function nextWeatherPoints(
  points: readonly WeatherPoint[],
  rows: readonly WeatherRow[],
  limit: number,
): WeatherPoint[] {
  const triedAt = new Map(rows.map((row) => [key(row), row.tried_at]));
  const fresh = points.filter((point) => !triedAt.has(key(point)));
  const tried = points
    .filter((point) => triedAt.has(key(point)))
    .sort((a, b) => (triedAt.get(key(a)) ?? 0) - (triedAt.get(key(b)) ?? 0));
  return [...fresh, ...tried].slice(0, limit);
}

const KELVIN = 273.15;

/** What `/api/weather` answers for a grid, from the rows of the table. */
export function weatherAnswer(
  name: 'wind',
  rows: readonly WeatherRow[],
): WindGridResponse;
export function weatherAnswer(
  name: 'temperature',
  rows: readonly WeatherRow[],
): TemperatureGridResponse;
export function weatherAnswer(
  name: WeatherGridName,
  rows: readonly WeatherRow[],
): WindGridResponse | TemperatureGridResponse;
export function weatherAnswer(
  name: WeatherGridName,
  rows: readonly WeatherRow[],
): WindGridResponse | TemperatureGridResponse {
  const byPoint = new Map(rows.map((row) => [key(row), row]));
  const found = WEATHER_GRIDS[name].flatMap((point) => {
    const row = byPoint.get(key(point));
    return row ? [row] : [];
  });
  if (name === 'wind') {
    const used = found.flatMap((row) =>
      row.wind_speed === null || row.wind_deg === null
        ? []
        : [{ row, speed: row.wind_speed, deg: row.wind_deg }],
    );
    return {
      grid: 'wind',
      updatedAt: newest(used.map(({ row }) => row)),
      points: used.map(({ row, speed, deg }) => ({
        coord: { lat: row.lat, lon: row.lon },
        wind: { speed, deg },
      })),
    };
  }
  const used = found.flatMap((row) =>
    row.temp_k === null ? [] : [{ row, tempK: row.temp_k }],
  );
  return {
    grid: 'temperature',
    updatedAt: newest(used.map(({ row }) => row)),
    points: used.map(({ row, tempK }) => ({
      lat: row.lat,
      lon: row.lon,
      val: tempK - KELVIN,
    })),
  };
}

function newest(rows: readonly WeatherRow[]): number | null {
  const times = rows.flatMap((row) =>
    row.fetched_at === null ? [] : [row.fetched_at],
  );
  return times.length === 0 ? null : Math.max(...times);
}

const SCHEMA = `CREATE TABLE IF NOT EXISTS weather_points (
  lat REAL NOT NULL,
  lon REAL NOT NULL,
  temp_k REAL,
  wind_speed REAL,
  wind_deg REAL,
  fetched_at INTEGER,
  tried_at INTEGER NOT NULL,
  PRIMARY KEY (lat, lon)
)`;

const COLUMNS = 'lat, lon, temp_k, wind_speed, wind_deg, fetched_at, tried_at';

/** Every row of the table; makes the table on the first call. */
export async function weatherRows(db: WeatherDb): Promise<WeatherRow[]> {
  await db.prepare(SCHEMA).run();
  const { results } = await db
    .prepare(`SELECT ${COLUMNS} FROM weather_points`)
    .all<WeatherRow>();
  return results;
}

const UPSTREAM = 'https://api.openweathermap.org/data/2.5/weather';

/**
 * One run of the scheduled task: asks the upstream for the next
 * `WEATHER_BATCH` points and stores each answer. A point with no data (an
 * error answer, or a call that failed) keeps its old values and only gets a
 * new `tried_at`.
 */
export async function refreshWeather(
  db: WeatherDb,
  fetchJson: WeatherFetchJson,
  apiKey: string,
  now: number,
): Promise<WeatherRefreshResult> {
  const rows = await weatherRows(db);
  const points = nextWeatherPoints(weatherPoints(), rows, WEATHER_BATCH);
  const answers = await Promise.all(
    points.map((point) =>
      fetchJson(
        `${UPSTREAM}?lat=${point.lat}&lon=${point.lon}&appid=${apiKey}`,
      ).then(parseObservation, () => null),
    ),
  );
  const store = db.prepare(
    `INSERT INTO weather_points (${COLUMNS}) VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (lat, lon) DO UPDATE SET
       temp_k = excluded.temp_k, wind_speed = excluded.wind_speed,
       wind_deg = excluded.wind_deg, fetched_at = excluded.fetched_at,
       tried_at = excluded.tried_at`,
  );
  const touch = db.prepare(
    `INSERT INTO weather_points (lat, lon, tried_at) VALUES (?, ?, ?)
     ON CONFLICT (lat, lon) DO UPDATE SET tried_at = excluded.tried_at`,
  );
  const statements = points.map((point, index) => {
    const answer = answers[index];
    return answer
      ? store.bind(
          point.lat,
          point.lon,
          answer.tempK,
          answer.windSpeed,
          answer.windDeg,
          now,
          now,
        )
      : touch.bind(point.lat, point.lon, now);
  });
  if (statements.length > 0) await db.batch(statements);
  return {
    tried: points.length,
    stored: answers.filter((answer) => answer !== null).length,
  };
}
