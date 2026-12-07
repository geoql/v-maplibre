/** Second argument of the `geotiff-load` event of the COG layer. */
export interface CogLoadOptions {
  geographicBounds: {
    west: number;
    south: number;
    east: number;
    north: number;
  };
}
