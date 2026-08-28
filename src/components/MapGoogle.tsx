import React from 'react';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { Coordinates, MapMarker, RouteInfo, FlightData } from '../types';
import { calculatePredictedTrajectory } from '../utils/geo';

interface MapGoogleProps {
  apiKey: string;
  center: Coordinates;
  zoom: number;
  markers: MapMarker[];
  selectedLocation: Coordinates | null;
  selectedLocationName?: string;
  activeTool: 'none' | 'measure' | 'add-marker' | 'route' | 'saved' | 'layers';
  onMapClick: (coords: Coordinates) => void;
  onMarkerClick: (marker: MapMarker) => void;
  routeInfo: RouteInfo | null;
  flights?: FlightData[];
  showFlights?: boolean;
  selectedFlight?: FlightData | null;
  onFlightClick?: (flight: FlightData) => void;
}

export const MapGoogle: React.FC<MapGoogleProps> = ({
  apiKey,
  center,
  zoom,
  markers,
  selectedLocation,
  selectedLocationName,
  activeTool,
  onMapClick,
  onMarkerClick,
  flights = [],
  showFlights = true,
  selectedFlight = null,
  onFlightClick,
}) => {
  const predictedTrajectory =
    selectedFlight && selectedFlight.speed > 0
      ? calculatePredictedTrajectory(
          { lat: selectedFlight.lat, lng: selectedFlight.lng },
          selectedFlight.speed,
          selectedFlight.heading,
          60,
          15
        )
      : [];

  return (
    <div className="w-full h-full relative">
      <APIProvider apiKey={apiKey}>
        <Map
          style={{ width: '100%', height: '100%' }}
          defaultCenter={{ lat: center.lat, lng: center.lng }}
          defaultZoom={zoom}
          center={{ lat: center.lat, lng: center.lng }}
          zoom={zoom}
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          gestureHandling="greedy"
          disableDefaultUI={false}
          onClick={(e) => {
            if (e.detail?.latLng) {
              onMapClick({
                lat: e.detail.latLng.lat,
                lng: e.detail.latLng.lng,
              });
            }
          }}
        >
          {/* Custom Saved Markers */}
          {markers.map((marker) => (
            <AdvancedMarker
              key={marker.id}
              position={{ lat: marker.position.lat, lng: marker.position.lng }}
              onClick={() => onMarkerClick(marker)}
              title={marker.title}
            >
              <Pin
                background={marker.color || (marker.category === 'favorite' ? '#ec4899' : '#3b82f6')}
                borderColor="#ffffff"
                glyphColor="#ffffff"
              />
            </AdvancedMarker>
          ))}

          {/* Predicted Trajectory Waypoints for Selected Flight */}
          {selectedFlight &&
            predictedTrajectory.slice(1).map((pt, idx) => (
              <AdvancedMarker
                key={`traj-${selectedFlight.id}-${pt.minutesAhead}`}
                position={{ lat: pt.position.lat, lng: pt.position.lng }}
                title={`Predicted Position: +${pt.minutesAhead} mins (${Math.round(pt.distanceKm)} km)`}
                zIndex={80}
              >
                <div className="flex items-center gap-1 bg-cyan-950/90 border border-cyan-400 text-cyan-200 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded shadow-lg">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  <span>+{pt.minutesAhead}m</span>
                </div>
              </AdvancedMarker>
            ))}

          {/* Live Flightradar24 Flights */}
          {showFlights &&
            flights.map((flight) => {
              const isSelected = selectedFlight?.id === flight.id || selectedFlight?.callsign === flight.callsign;
              const size = isSelected ? 36 : 28;
              const planeColor = isSelected ? '#fbbf24' : '#38bdf8';

              return (
                <AdvancedMarker
                  key={`flight-${flight.id}`}
                  position={{ lat: flight.lat, lng: flight.lng }}
                  onClick={() => onFlightClick && onFlightClick(flight)}
                  title={`${flight.callsign} (${flight.airline}) - ${flight.altitude.toLocaleString()}ft`}
                  zIndex={isSelected ? 100 : 10}
                >
                  <div className="relative flex flex-col items-center justify-center cursor-pointer group">
                    <div
                      className="transition-transform duration-300 drop-shadow-md"
                      style={{ transform: `rotate(${flight.heading}deg)` }}
                    >
                      <svg viewBox="0 0 24 24" width={size} height={size} fill={planeColor} stroke="#0f172a" strokeWidth="1.2">
                        <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
                      </svg>
                    </div>
                    <div
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded shadow whitespace-nowrap -mt-1 ${
                        isSelected ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-300' : 'bg-slate-900/90 text-sky-300 border border-sky-600/60'
                      }`}
                    >
                      {flight.callsign}
                    </div>
                  </div>
                </AdvancedMarker>
              );
            })}

          {/* Selected Search / Click Location */}
          {selectedLocation && (
            <AdvancedMarker
              position={{ lat: selectedLocation.lat, lng: selectedLocation.lng }}
              title={selectedLocationName || 'Selected Location'}
            >
              <Pin background="#ef4444" borderColor="#ffffff" glyphColor="#ffffff" />
            </AdvancedMarker>
          )}
        </Map>
      </APIProvider>
    </div>
  );
};

