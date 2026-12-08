import type { ComponentPublicInstance } from 'vue';
import type { Map as MaplibreMap } from 'maplibre-gl';
import type { CategoryLegendItem, GradientLegendItem } from '@geoql/v-maplibre';
import type {
  AirQualityData,
  CityWeather,
  WeatherMapContainerProps,
  WeatherMarkerRefSetter,
} from '~/types/weather';

const TEMPERATURE_LEGEND: GradientLegendItem = {
  min: -20,
  max: 35,
  colors: [
    '#1e40af',
    '#3b82f6',
    '#06b6d4',
    '#22c55e',
    '#eab308',
    '#f97316',
    '#ef4444',
  ],
  stops: [-20, -10, 0, 10, 20, 28, 35],
  minLabel: '-20°',
  maxLabel: '35°+',
};

const AQI_LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'good', label: 'Good (0-50)', color: '#22c55e' },
  { value: 'moderate', label: 'Moderate (51-100)', color: '#eab308' },
  { value: 'sensitive', label: 'Sensitive (101-150)', color: '#f97316' },
  { value: 'unhealthy', label: 'Unhealthy (151-200)', color: '#ef4444' },
  {
    value: 'very-unhealthy',
    label: 'Very Unhealthy (201-300)',
    color: '#a855f7',
  },
  { value: 'hazardous', label: 'Hazardous (301+)', color: '#881337' },
];

/** Map options, markers and legends of `examples/weather/MapContainer.vue`. */
export function useWeatherMapContainer(
  props: WeatherMapContainerProps,
  onSelectCity: (city: CityWeather) => void,
) {
  const mapId = useId();
  const { mapStyle } = useMapStyle();
  const mapRef = ref<MaplibreMap | null>(null);

  const mapOptions = computed(() => ({
    container: `weather-dashboard-${mapId}`,
    style: mapStyle.value,
    center: [20, 20] as [number, number],
    zoom: 1.5,
    minZoom: 1,
    projection: 'globe' as const,
  }));

  function getCityAqi(cityName: string): AirQualityData | undefined {
    return props.citiesAirQuality.get(cityName);
  }

  // Stable per-city coordinate/style objects so the v-for does not allocate on re-render
  const cityMarkers = computed(() =>
    props.citiesWeather.map((city) => {
      const aqi = getCityAqi(city.name);
      const aqiColor = aqi ? props.getAqiLevel(aqi.us_aqi).color : '';
      return {
        city,
        coordinates: [city.lon, city.lat] as [number, number],
        tempStyle: {
          color: props.getTemperatureColor(city.current.temperature_2m),
        },
        aqi,
        aqiStyle: {
          backgroundColor: `${aqiColor}20`,
          color: aqiColor,
        },
      };
    }),
  );

  function getMarkerButtonClass(city: CityWeather): string {
    return props.selectedCity?.name === city.name ? 'ring-2 ring-primary' : '';
  }

  function wrapMarkerRef(
    setRef: WeatherMarkerRefSetter,
  ): (el: Element | ComponentPublicInstance | null) => void {
    return (el) => {
      if (el instanceof Element) {
        setRef(el);
      }
    };
  }

  function handleMapLoad(map: MaplibreMap): void {
    mapRef.value = map;
  }

  function handleMarkerClick(city: CityWeather): void {
    onSelectCity(city);
    mapRef.value?.flyTo({
      center: [city.lon, city.lat],
      zoom: 5,
      duration: 1500,
    });
  }

  return {
    mapRef,
    mapStyle,
    mapOptions,
    cityMarkers,
    getMarkerButtonClass,
    wrapMarkerRef,
    temperatureLegend: TEMPERATURE_LEGEND,
    aqiLegendItems: AQI_LEGEND_ITEMS,
    handleMapLoad,
    handleMarkerClick,
  };
}
