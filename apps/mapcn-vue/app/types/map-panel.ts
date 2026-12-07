export interface MapPanelCity {
  name: string;
  country: string;
  coordinates: [number, number];
  population: string;
}

/** Props of `examples/map-panel/CityList.vue`. */
export interface MapPanelCityListProps {
  cities: MapPanelCity[];
  selected: MapPanelCity;
}

/** Events of `examples/map-panel/CityList.vue`. */
export interface MapPanelCityListEmits {
  select: [city: MapPanelCity];
}
