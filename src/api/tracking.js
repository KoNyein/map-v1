import { fetchAPI } from './pocketworld';

export async function getFlights(bbox) {
  if (!bbox) return [];
  const { west, south, east, north } = bbox;
  return fetchAPI(`/api/flights?wire=1&bbox=${west},${south},${east},${north}`, 15000);
}

export async function getFlightTrack(icao24) {
  return fetchAPI(`/api/flight-track/${icao24}`, 30000);
}

export async function getShips() {
  return fetchAPI('/api/ships', 30000);
}

export async function getAirportFlights(code) {
  return fetchAPI(`/api/airport/${code}/flights`, 60000);
}
