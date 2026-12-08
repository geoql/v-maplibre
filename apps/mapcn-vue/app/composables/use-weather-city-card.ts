import type { WeatherCityCardProps, WeatherForecastDay } from '~/types/weather';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** 7-day forecast rows of `examples/weather/CityCard.vue`. */
export function useWeatherCityCard(props: WeatherCityCardProps) {
  function getDayName(dateStr: string): string {
    return DAY_NAMES[new Date(dateStr).getDay()] ?? '';
  }

  // Stable per-day style objects so the v-for does not allocate on re-render
  const forecastDays = computed<WeatherForecastDay[]>(() => {
    const daily = props.forecast?.daily;
    if (!daily) return [];
    return daily.time.map((day, idx) => {
      const max = daily.temperature_2m_max[idx] ?? 0;
      return {
        day,
        dayName: getDayName(day),
        icon: props.getWeatherIcon(daily.weather_code[idx] ?? 0),
        maxTemp: Math.round(max),
        minTemp: Math.round(daily.temperature_2m_min[idx] ?? 0),
        maxStyle: { color: props.getTemperatureColor(max) },
      };
    });
  });

  return { forecastDays };
}
