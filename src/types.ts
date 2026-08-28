export type MapProvider = 'google' | 'osm';

export type MapTheme = 'standard' | 'satellite' | 'terrain' | 'dark' | 'voyager';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface MapMarker {
  id: string;
  title: string;
  description?: string;
  position: Coordinates;
  category: 'favorite' | 'poi' | 'custom' | 'search' | 'measurement';
  color?: string;
  createdAt: number;
  tags?: string[];
}

export interface SearchResult {
  id: string;
  name: string;
  displayName: string;
  position: Coordinates;
  type: string;
  importance?: number;
  address?: string;
}

export interface RoutePoint {
  position: Coordinates;
  name: string;
}

export interface RouteInfo {
  distanceKm: number;
  durationMinutes: number;
  waypoints: Coordinates[];
  instructions: string[];
}

export interface MeasurementState {
  active: boolean;
  points: Coordinates[];
  totalDistanceMeters: number;
}

export interface LayerSettings {
  showTraffic: boolean;
  showTransit: boolean;
  showTerrain: boolean;
  showCustomMarkers: boolean;
  showSavedPlaces: boolean;
}

export interface FlightData {
  id: string;
  callsign: string;
  airline: string;
  origin: string;
  destination: string;
  lat: number;
  lng: number;
  heading: number; // 0 to 360 degrees
  altitude: number; // feet
  speed: number; // knots
  aircraftType: string;
  status: string;
  trail?: Coordinates[];
}

export interface FlightAlertRule {
  flightId: string;
  callsign: string;
  aircraftType: string;
  lastKnownAltitude: number;
  lastKnownStatus: string;
  alertOnAltitudeChange: boolean;
  alertOnStatusChange: boolean;
  altitudeThresholdFeet: number; // e.g. 500 ft
  createdAt: number;
}

export interface FlightAlertEvent {
  id: string;
  flightId: string;
  callsign: string;
  timestamp: number;
  type: 'altitude' | 'status' | 'both';
  title: string;
  message: string;
  oldValue: string | number;
  newValue: string | number;
}

export interface TrajectoryPoint {
  position: Coordinates;
  minutesAhead: number;
  distanceKm: number;
}

