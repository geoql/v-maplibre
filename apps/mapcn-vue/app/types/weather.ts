export interface CityInfo {
  name: string;
  lat: number;
  lon: number;
  country: string;
}

export interface CurrentWeather {
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  weather_code: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
  is_day: number;
}

export interface CityWeather extends CityInfo {
  current: CurrentWeather;
}

export interface DailyForecast {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_sum: number[];
  wind_speed_10m_max: number[];
  sunrise: string[];
  sunset: string[];
}

export interface CityForecast {
  latitude: number;
  longitude: number;
  current: CurrentWeather & {
    wind_gusts_10m: number;
    uv_index: number;
  };
  daily: DailyForecast;
}

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
  population?: number;
}

export interface OpenMeteoCurrentResponse {
  latitude: number;
  longitude: number;
  current: CurrentWeather;
}

export interface AirQualityData {
  us_aqi: number;
  european_aqi: number;
  pm10: number;
  pm2_5: number;
}

export interface AqiLevel {
  label: string;
  color: string;
  textColor: string;
}

export interface CityAirQuality extends CityInfo {
  airQuality: AirQualityData;
}

export interface OpenMeteoAirQualityResponse {
  latitude: number;
  longitude: number;
  current: AirQualityData;
}

/** Props of `examples/weather/CityCard.vue`. */
export interface WeatherCityCardProps {
  city: CityWeather;
  forecast: CityForecast | null;
  airQuality: AirQualityData | null;
  isForecastLoading: boolean;
  getWeatherIcon: (code: number) => string;
  getWeatherDescription: (code: number) => string;
  getTemperatureColor: (temp: number) => string;
  getAqiLevel: (aqi: number) => AqiLevel;
}

/** Events of `examples/weather/CityCard.vue`. */
export interface WeatherCityCardEmits {
  close: [];
}

/** Props of `examples/weather/ControlPanel.vue`. */
export interface WeatherControlPanelProps {
  searchResults: GeocodingResult[];
}

/** Events of `examples/weather/ControlPanel.vue`. */
export interface WeatherControlPanelEmits {
  search: [query: string];
  selectResult: [result: GeocodingResult];
  clear: [];
}

/** One day row of the 7-day forecast in `examples/weather/CityCard.vue`. */
export interface WeatherForecastDay {
  day: string;
  dayName: string;
  icon: string;
  maxTemp: number;
  minTemp: number;
  maxStyle: { color: string };
}

/** Props of `examples/weather/AirQualityCard.vue`. */
export interface WeatherAirQualityCardProps {
  airQuality: AirQualityData;
  getAqiLevel: (aqi: number) => AqiLevel;
}

/** Props of `examples/weather/ForecastList.vue`. */
export interface WeatherForecastListProps {
  forecast: CityForecast | null;
  isForecastLoading: boolean;
  forecastDays: WeatherForecastDay[];
}

/** Props of `examples/weather/Overlays.vue`. */
export interface WeatherOverlaysProps {
  isLoading: boolean;
  empty: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

/** Events of `examples/weather/Overlays.vue`. */
export interface WeatherOverlaysEmits {
  refresh: [];
}

/** Props of `examples/weather/CityMarker.vue`. */
export interface WeatherCityMarkerProps {
  city: CityWeather;
  tempStyle: { color: string };
  aqi: AirQualityData | undefined;
  aqiStyle: { backgroundColor: string; color: string };
  buttonClass: string;
  getWeatherIcon: (code: number) => string;
}

/** Events of `examples/weather/CityMarker.vue`. */
export interface WeatherCityMarkerEmits {
  select: [];
}

/** Props of `examples/weather/MapContainer.vue`. */
export interface WeatherMapContainerProps {
  citiesWeather: CityWeather[];
  citiesAirQuality: Map<string, AirQualityData>;
  selectedCity: CityWeather | null;
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  getTemperatureColor: (temp: number) => string;
  getWeatherIcon: (code: number) => string;
  getAqiLevel: (aqi: number) => AqiLevel;
}

/** Events of `examples/weather/MapContainer.vue`. */
export interface WeatherMapContainerEmits {
  selectCity: [city: CityWeather];
  refresh: [];
}

/** Ref setter of a marker element in `examples/weather/MapContainer.vue`. */
export type WeatherMarkerRefSetter = (el: Element | null) => void;
