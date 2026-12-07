import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { PickingInfo } from '@deck.gl/core';
import type { MapOptions } from 'maplibre-gl';

export interface EarthquakeProperties {
  mag: number;
  place: string;
  time: number;
  url: string;
  title: string;
}

export interface EarthquakeFeature {
  id: string;
  type: 'Feature';
  geometry: {
    type: 'Point';
    coordinates: [number, number, number];
  };
  properties: EarthquakeProperties;
}

export interface EarthquakeGeoJSON {
  type: 'FeatureCollection';
  metadata: { title: string; count: number };
  features: EarthquakeFeature[];
}

export interface EarthquakeData {
  coordinates: [number, number];
  magnitude: number;
  depth: number;
  place: string;
  time: number;
  title: string;
}

export interface EarthquakeGlobeInfoPanelProps {
  quake: EarthquakeData | null;
  magnitudeBarWidth: string;
  depthBarWidth: string;
  formattedTime: string;
}

export interface EarthquakeGlobeInfoPanelEmits {
  close: [];
}

export interface EarthquakeGlobeMapContainerProps {
  mapOptions: MapOptions;
  earthquakeData: EarthquakeData[];
  loading: boolean;
  legendItems: CategoryLegendItem[];
  sunAzimuth: number;
  sunAltitude: number;
  localSunAltitude: number;
  getPosition: (d: unknown) => [number, number];
  getRadius: (d: unknown) => number;
  getFillColor: (d: unknown) => [number, number, number, number];
}

export interface EarthquakeGlobeMapContainerEmits {
  quakeClick: [info: PickingInfo];
}
