/** One feature of the GeoJSON example, as the layer accessors see it. */
export interface GeojsonFeature {
  properties: {
    color?: [number, number, number];
    height?: number;
  };
}
