import { Coordinates, SearchResult } from '../types';

/**
 * Calculates the great-circle distance between two points using the Haversine formula
 */
export function calculateHaversineDistance(coord1: Coordinates, coord2: Coordinates): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (coord1.lat * Math.PI) / 180;
  const φ2 = (coord2.lat * Math.PI) / 180;
  const Δφ = ((coord2.lat - coord1.lat) * Math.PI) / 180;
  const Δλ = ((coord2.lng - coord1.lng) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // in meters
}

export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  const km = meters / 1000;
  return `${km.toFixed(2)} km (${(km * 0.621371).toFixed(2)} mi)`;
}

export function formatCoordinates(coords: Coordinates): string {
  const latDir = coords.lat >= 0 ? 'N' : 'S';
  const lngDir = coords.lng >= 0 ? 'E' : 'W';
  return `${Math.abs(coords.lat).toFixed(5)}° ${latDir}, ${Math.abs(coords.lng).toFixed(5)}° ${lngDir}`;
}

export async function searchNominatim(query: string): Promise<SearchResult[]> {
  if (!query.trim()) return [];
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
      query
    )}&addressdetails=1&limit=8`;
    const res = await fetch(url, {
      headers: {
        'Accept-Language': 'en',
      },
    });
    if (!res.ok) throw new Error('Search failed');
    const data = await res.json();
    return data.map((item: any) => ({
      id: String(item.place_id),
      name: item.name || item.display_name.split(',')[0],
      displayName: item.display_name,
      position: {
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
      },
      type: item.type || item.class || 'place',
      importance: item.importance,
      address: item.display_name,
    }));
  } catch (error) {
    console.error('Geocoding search error:', error);
    return [];
  }
}

export async function reverseGeocodeNominatim(coords: Coordinates): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lng}&zoom=18&addressdetails=1`;
    const res = await fetch(url, {
      headers: {
        'Accept-Language': 'en',
      },
    });
    if (!res.ok) throw new Error('Reverse geocode failed');
    const data = await res.json();
    return data.display_name || `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`;
  } catch (error) {
    console.error('Reverse geocode error:', error);
    return `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`;
  }
}

export const PRESET_LOCATIONS = [
  { name: 'Tokyo, Japan', coords: { lat: 35.6762, lng: 139.6503 }, zoom: 12 },
  { name: 'London, UK', coords: { lat: 51.5074, lng: -0.1278 }, zoom: 12 },
  { name: 'New York, USA', coords: { lat: 40.7128, lng: -74.006 }, zoom: 12 },
  { name: 'Paris, France', coords: { lat: 48.8566, lng: 2.3522 }, zoom: 13 },
  { name: 'Singapore', coords: { lat: 1.3521, lng: 103.8198 }, zoom: 13 },
  { name: 'Sydney, Australia', coords: { lat: -33.8688, lng: 151.2093 }, zoom: 12 },
  { name: 'Yangon, Myanmar', coords: { lat: 16.8409, lng: 96.1735 }, zoom: 13 },
  { name: 'Cairo, Egypt', coords: { lat: 30.0444, lng: 31.2357 }, zoom: 12 },
];

/**
  * Calculates future projected trajectory points given current coordinates, ground speed (knots), and track heading (degrees).
  * Uses spherical geodesic forward projection.
  */
export function calculatePredictedTrajectory(
  start: Coordinates,
  speedKnots: number,
  headingDegrees: number,
  totalDurationMinutes: number = 60,
  intervalMinutes: number = 10
): Array<{ position: Coordinates; minutesAhead: number; distanceKm: number }> {
  if (!start || speedKnots <= 0) {
    return [{ position: start, minutesAhead: 0, distanceKm: 0 }];
  }

  const R = 6371e3; // Earth radius in meters
  const speedMetersPerSec = speedKnots * 0.514444;
  const bearingRad = (headingDegrees * Math.PI) / 180;
  const lat1Rad = (start.lat * Math.PI) / 180;
  const lng1Rad = (start.lng * Math.PI) / 180;

  const points: Array<{ position: Coordinates; minutesAhead: number; distanceKm: number }> = [
    { position: start, minutesAhead: 0, distanceKm: 0 },
  ];

  const intervals = Math.floor(totalDurationMinutes / intervalMinutes);
  for (let i = 1; i <= intervals; i++) {
    const minutes = i * intervalMinutes;
    const distanceMeters = speedMetersPerSec * (minutes * 60);
    const angularDist = distanceMeters / R;

    const lat2Rad = Math.asin(
      Math.sin(lat1Rad) * Math.cos(angularDist) +
        Math.cos(lat1Rad) * Math.sin(angularDist) * Math.cos(bearingRad)
    );

    const lng2Rad =
      lng1Rad +
      Math.atan2(
        Math.sin(bearingRad) * Math.sin(angularDist) * Math.cos(lat1Rad),
        Math.cos(angularDist) - Math.sin(lat1Rad) * Math.sin(lat2Rad)
      );

    const lat2 = (lat2Rad * 180) / Math.PI;
    const lng2 = (((lng2Rad * 180) / Math.PI + 540) % 360) - 180;

    points.push({
      position: { lat: lat2, lng: lng2 },
      minutesAhead: minutes,
      distanceKm: distanceMeters / 1000,
    });
  }

  return points;
}

/**
 * Plays a pleasant cockpit-style two-tone chime for flight alerts
 */
export function playFlightAlertChime(): void {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    const now = ctx.currentTime;
    // Tone 1 (High tone)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(880, now); // A5
    gain1.gain.setValueAtTime(0.15, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.35);

    // Tone 2 (Higher resolve tone)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1174.66, now + 0.15); // D6
    gain2.gain.setValueAtTime(0.18, now + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.15);
    osc2.stop(now + 0.55);
  } catch (e) {
    console.warn('Audio chime could not play:', e);
  }
}
