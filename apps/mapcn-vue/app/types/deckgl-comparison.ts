/** Second argument of the `geotiff-load` event of the COG layer. */
export interface ComparisonLoadOptions {
  geographicBounds: {
    west: number;
    south: number;
    east: number;
    north: number;
  };
}
