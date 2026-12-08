import type { GrrrDb } from './grrr';

/** The two sets of points that `/api/weather` serves. */
export type WeatherGridName = 'wind' | 'temperature';

export interface WeatherPoint {
  lat: number;
  lon: number;
}

/** What one current-weather answer of the upstream gives for a point. */
export interface WeatherObservation {
  /** Kelvin, the upstream's default unit. */
  tempK: number;
  /** Metres per second; null when the upstream sent no wind. */
  windSpeed: number | null;
  /** Degrees, the direction the wind comes from. */
  windDeg: number | null;
}

/** One row of the D1 table `weather_points`. */
export interface WeatherRow {
  lat: number;
  lon: number;
  temp_k: number | null;
  wind_speed: number | null;
  wind_deg: number | null;
  /** Epoch ms of the last answer with data; null before the first one. */
  fetched_at: number | null;
  /** Epoch ms of the last call, with data or not. */
  tried_at: number;
}

/** A wind point, in the shape of the upstream's current-weather answer. */
export interface WindGridPoint {
  coord: WeatherPoint;
  wind: { speed: number; deg: number };
}

/** A temperature point; `val` is in degrees Celsius. */
export interface TemperatureGridPoint extends WeatherPoint {
  val: number;
}

interface WeatherGridAnswer<Name extends WeatherGridName, Point> {
  grid: Name;
  /** Epoch ms of the newest data in `points`; null when there is none. */
  updatedAt: number | null;
  points: Point[];
}

/** `/api/weather?grid=wind`. */
export type WindGridResponse = WeatherGridAnswer<'wind', WindGridPoint>;

/** `/api/weather?grid=temperature`. */
export type TemperatureGridResponse = WeatherGridAnswer<
  'temperature',
  TemperatureGridPoint
>;

/** Fetches a URL and gives the parsed JSON body, whatever the status. */
export type WeatherFetchJson = (url: string) => Promise<unknown>;

/** The part of the D1 binding the weather refresh uses. */
export type WeatherDb = GrrrDb;

/** What one run of the refresh did. */
export interface WeatherRefreshResult {
  tried: number;
  stored: number;
}
