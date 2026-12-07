/** One taxi trip drawn by the trips example. */
export interface TaxiTripDatum {
  path: [number, number][];
  timestamps: number[];
  vendor: number;
}
