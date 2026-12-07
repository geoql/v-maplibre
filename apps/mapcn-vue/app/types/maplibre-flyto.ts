/** A camera animation the fly-to example can run. */
export type FlytoAnimationType = 'flyTo' | 'easeTo' | 'jumpTo';

/** A city the fly-to example can animate to. */
export interface CityLocation {
  name: string;
  coordinates: [number, number];
  zoom: number;
  pitch?: number;
  bearing?: number;
}

/** Props of `examples/maplibre-flyto/Panel.vue`. */
export interface MaplibreFlytoPanelProps {
  cities: CityLocation[];
  currentCity: CityLocation;
  animationType: FlytoAnimationType;
  duration: number;
}

/** Events of `examples/maplibre-flyto/Panel.vue`. */
export interface MaplibreFlytoPanelEmits {
  'update:animationType': [animationType: FlytoAnimationType];
  'update:duration': [duration: number];
  flyTo: [city: CityLocation];
  reset: [];
}
