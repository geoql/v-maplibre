import type { LngLatLike, Map } from 'maplibre-gl';

/** Payload of a cluster or unclustered point click on the cluster map. */
export interface ClusterClickEvent {
  features: GeoJSON.Feature[];
  coordinates: { lng: number; lat: number };
}

/** Props of `examples/cluster/MapContainer.vue`. */
export interface ClusterMapContainerProps {
  pointsData: GeoJSON.FeatureCollection;
  showPopup: boolean;
  popupCoordinates: LngLatLike;
  popupContent: { id: number } | null;
}

/** Props of `examples/cluster/PopupCard.vue`. */
export interface ClusterPopupCardProps {
  pointId: number;
  coordinates: [number, number];
}

/** Events of `examples/cluster/MapContainer.vue`. */
export interface ClusterMapContainerEmits {
  loaded: [map: Map];
  clusterClick: [event: ClusterClickEvent];
  pointClick: [event: ClusterClickEvent];
  closePopup: [];
}
