export interface ForecastCity {
  name: string;
  coordinates: [number, number];
  /** Daily mean temperature in °C, one value per forecast day. */
  temps: number[];
}
