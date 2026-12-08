export interface Observer {
  id: string;
  position: [number, number];
  heightM: number;
  label: string;
}

export interface ViewshedPolygon {
  observerId: string;
  polygon: [number, number][];
  color: [number, number, number, number];
}

export interface ViewshedConfig {
  baseRangeM: number;
  heightOptions: number[];
  maxObservers: number;
  rayCount: number;
}

export interface ObserverDatum {
  lng: number;
  lat: number;
  observerId: string;
}

export interface ObserverLabelDatum {
  position: [number, number];
  text: string;
}

/** Props of `examples/viewshed/MapContainer.vue`. */
export interface ViewshedMapContainerProps {
  observers: Observer[];
  viewshedPolygons: ViewshedPolygon[];
}

/** Events of `examples/viewshed/MapContainer.vue`. */
export interface ViewshedMapContainerEmits {
  mapClick: [position: [number, number]];
}

/** Props of `examples/viewshed/Layers.vue`. */
export interface ViewshedLayersProps {
  observers: Observer[];
  viewshedPolygons: ViewshedPolygon[];
}

/** Props of `examples/viewshed/ControlPanel.vue`. */
export interface ViewshedControlPanelProps {
  observers: Observer[];
  observerHeight: number;
  heightOptions: number[];
  maxObservers: number;
  totalVisibleAreaKm2: number;
}

/** Events of `examples/viewshed/ControlPanel.vue`. */
export interface ViewshedControlPanelEmits {
  setHeight: [heightM: number];
  removeObserver: [id: string];
  clearAll: [];
}
/** Props of `examples/viewshed/ObserverList.vue`. */
export interface ViewshedObserverListProps {
  observers: Observer[];
  maxObservers: number;
}

/** Events of `examples/viewshed/ObserverList.vue`. */
export interface ViewshedObserverListEmits {
  remove: [id: string];
}
