import { fetchAPI } from './pocketworld';

export async function getWeather(countryCode = 'MM') {
  return fetchAPI(`/api/weather/${countryCode}`, 30 * 60 * 1000);
}

export async function getLightning() {
  return fetchAPI('/api/lightning', 60 * 1000);
}

export async function getAirQuality() {
  return fetchAPI('/api/air-quality', 60 * 60 * 1000);
}

export async function getWeatherCities() {
  return fetchAPI('/api/weather/cities', 30 * 60 * 1000);
}
