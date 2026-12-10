/** The two projections the globe-to-mercator example switches between. */
export type GlobeToMercatorProjection = 'globe' | 'mercator';

/** A city the globe-to-mercator example can fly to. */
export interface GlobeToMercatorCity {
  name: string;
  coordinates: [number, number];
  /** Metro population in millions, for the size of the dot. */
  population: number;
}

/** One 3D column around a city, drawn at city zoom. */
export interface GlobeToMercatorDistrict {
  position: [number, number];
  /** Column height in metres. */
  height: number;
}

/** Props of `examples/globe-to-mercator/Panel.vue`. */
export interface GlobeToMercatorPanelProps {
  cities: GlobeToMercatorCity[];
  currentCity: string | null;
  zoom: number;
  projection: GlobeToMercatorProjection;
  /** `mercatorAboveZoom` of the map. */
  threshold: number;
  /** Zoom band below the threshold before the map returns to globe. */
  band: number;
}

/** Events of `examples/globe-to-mercator/Panel.vue`. */
export interface GlobeToMercatorPanelEmits {
  flyTo: [city: GlobeToMercatorCity];
  reset: [];
}

/** Props of `examples/globe-to-mercator/Layers.vue`. */
export interface GlobeToMercatorLayersProps {
  cities: GlobeToMercatorCity[];
  districts: GlobeToMercatorDistrict[];
}

/** Props of `examples/globe-to-mercator/ZoomGauge.vue`. */
export interface GlobeToMercatorZoomGaugeProps {
  zoom: number;
  threshold: number;
  band: number;
  /** Highest zoom the gauge shows. */
  maxZoom: number;
}
