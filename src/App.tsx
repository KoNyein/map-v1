import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Coordinates, MapMarker, MapTheme, MapProvider, RouteInfo, FlightData, FlightAlertRule, FlightAlertEvent } from './types';
import { Navbar } from './components/Navbar';
import { MapLeaflet } from './components/MapLeaflet';
import { MapGoogle } from './components/MapGoogle';
import { Sidebar } from './components/Sidebar';
import { AddMarkerModal } from './components/AddMarkerModal';
import { PlaceDetailModal } from './components/PlaceDetailModal';
import { FlightDetailModal } from './components/FlightDetailModal';
import { FlightAlertToast } from './components/FlightAlertToast';
import { BottomBar } from './components/BottomBar';
import { calculateHaversineDistance, reverseGeocodeNominatim, playFlightAlertChime } from './utils/geo';

const INITIAL_MARKERS: MapMarker[] = [
  {
    id: 'marker-1',
    title: 'Shwedagon Pagoda',
    description: 'Iconic gilded stupa and sacred Buddhist pagoda.',
    position: { lat: 16.7983, lng: 96.1497 },
    category: 'favorite',
    color: '#ec4899',
    createdAt: Date.now() - 1000000,
    tags: ['landmark', 'culture'],
  },
  {
    id: 'marker-2',
    title: 'Kandawgyi Lake',
    description: 'Scenic natural lake with royal barge Karaweik palace.',
    position: { lat: 16.795, lng: 96.162 },
    category: 'poi',
    color: '#3b82f6',
    createdAt: Date.now() - 500000,
    tags: ['lake', 'nature'],
  },
  {
    id: 'marker-3',
    title: 'Yangon Downtown & Sule',
    description: 'Historic city center with colonial architecture.',
    position: { lat: 16.7744, lng: 96.1587 },
    category: 'poi',
    color: '#10b981',
    createdAt: Date.now() - 200000,
    tags: ['heritage', 'city'],
  },
];

export function App() {
  // Map Viewport
  const [center, setCenter] = useState<Coordinates>({ lat: 16.7983, lng: 96.1497 });
  const [zoom, setZoom] = useState<number>(13);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  // Map Provider & Theme
  const [googleApiKey, setGoogleApiKey] = useState<string>(() => {
    return (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string) || localStorage.getItem('gmaps_api_key') || '';
  });
  const [mapProvider, setMapProvider] = useState<MapProvider>(() => {
    const key = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string) || localStorage.getItem('gmaps_api_key');
    return key ? 'google' : 'osm';
  });
  const [mapTheme, setMapTheme] = useState<MapTheme>('dark');

  // Flight Radar 24 Layer State
  const [showFlights, setShowFlights] = useState<boolean>(true);
  const [flights, setFlights] = useState<FlightData[]>([]);
  const [selectedFlight, setSelectedFlight] = useState<FlightData | null>(null);
  const [isLoadingFlights, setIsLoadingFlights] = useState<boolean>(false);

  // Flight Alerts & Notifications State
  const [flightAlerts, setFlightAlerts] = useState<FlightAlertRule[]>(() => {
    try {
      const saved = localStorage.getItem('map_v1_flight_alerts');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [alertEvents, setAlertEvents] = useState<FlightAlertEvent[]>([]);

  // Persist alert rules
  useEffect(() => {
    localStorage.setItem('map_v1_flight_alerts', JSON.stringify(flightAlerts));
  }, [flightAlerts]);

  // Tools & Modals
  const [activeTool, setActiveTool] = useState<'none' | 'measure' | 'add-marker' | 'route' | 'saved' | 'layers'>('none');
  const [selectedLocation, setSelectedLocation] = useState<Coordinates | null>(null);
  const [selectedLocationName, setSelectedLocationName] = useState<string | undefined>();
  const [addMarkerCoords, setAddMarkerCoords] = useState<Coordinates | null>(null);

  // Place Detail Modal
  const [detailMarker, setDetailMarker] = useState<MapMarker | null>(null);
  const [detailCoords, setDetailCoords] = useState<Coordinates | null>(null);
  const [detailName, setDetailName] = useState<string | undefined>();

  // Markers
  const [markers, setMarkers] = useState<MapMarker[]>(() => {
    try {
      const saved = localStorage.getItem('map_v1_saved_markers');
      return saved ? JSON.parse(saved) : INITIAL_MARKERS;
    } catch {
      return INITIAL_MARKERS;
    }
  });

  // Save markers to LocalStorage
  useEffect(() => {
    localStorage.setItem('map_v1_saved_markers', JSON.stringify(markers));
  }, [markers]);

  // Fetch Flights from Flightradar24 / OpenSky API
  const fetchLiveFlights = useCallback(async () => {
    setIsLoadingFlights(true);
    try {
      const res = await fetch('/api/flights');
      if (res.ok) {
        const data = await res.json();
        if (data.flights && Array.isArray(data.flights)) {
          const freshFlights: FlightData[] = data.flights;
          setFlights(freshFlights);

          // Update selected flight if active
          setSelectedFlight((current) => {
            if (!current) return null;
            const updated = freshFlights.find(
              (f: FlightData) => f.id === current.id || f.callsign === current.callsign
            );
            return updated || current;
          });

          // Evaluate configured Flight Alerts against fresh telemetry
          setFlightAlerts((currentRules) => {
            if (currentRules.length === 0) return currentRules;

            let updatedAny = false;
            const newRules = currentRules.map((rule) => {
              const matchedFlight = freshFlights.find(
                (f) => f.id === rule.flightId || f.callsign === rule.callsign
              );

              if (!matchedFlight) return rule;

              let triggered = false;
              let eventType: 'altitude' | 'status' | 'both' = 'altitude';
              let title = '';
              let msg = '';
              let oldVal: string | number = '';
              let newVal: string | number = '';

              const altThreshold = rule.altitudeThresholdFeet || 500;
              const altDiff = Math.abs(matchedFlight.altitude - rule.lastKnownAltitude);
              const altChanged =
                rule.alertOnAltitudeChange &&
                matchedFlight.altitude > 0 &&
                rule.lastKnownAltitude > 0 &&
                altDiff >= altThreshold;

              const statusChanged =
                rule.alertOnStatusChange &&
                matchedFlight.status &&
                rule.lastKnownStatus &&
                matchedFlight.status.toLowerCase() !== rule.lastKnownStatus.toLowerCase();

              if (altChanged && statusChanged) {
                triggered = true;
                eventType = 'both';
                title = 'Altitude & Status Changed';
                msg = `Altitude shifted to ${matchedFlight.altitude.toLocaleString()} ft (${
                  matchedFlight.altitude > rule.lastKnownAltitude ? 'Climbing ▲' : 'Descending ▼'
                }) and status became "${matchedFlight.status}".`;
                oldVal = `${rule.lastKnownAltitude} ft, ${rule.lastKnownStatus}`;
                newVal = `${matchedFlight.altitude} ft, ${matchedFlight.status}`;
              } else if (altChanged) {
                triggered = true;
                eventType = 'altitude';
                const isClimb = matchedFlight.altitude > rule.lastKnownAltitude;
                title = isClimb ? 'Altitude Increased ▲' : 'Altitude Decreased ▼';
                msg = `Altitude shifted from ${rule.lastKnownAltitude.toLocaleString()} ft to ${matchedFlight.altitude.toLocaleString()} ft (${isClimb ? '+' : '-'}${altDiff.toLocaleString()} ft).`;
                oldVal = rule.lastKnownAltitude;
                newVal = matchedFlight.altitude;
              } else if (statusChanged) {
                triggered = true;
                eventType = 'status';
                title = 'Flight Status Updated';
                msg = `Flight status changed from "${rule.lastKnownStatus}" to "${matchedFlight.status}".`;
                oldVal = rule.lastKnownStatus;
                newVal = matchedFlight.status;
              }

              if (triggered) {
                updatedAny = true;
                // Play audio alert chime
                playFlightAlertChime();

                // Add to toast notifications
                const newEvt: FlightAlertEvent = {
                  id: `evt-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                  flightId: matchedFlight.id,
                  callsign: matchedFlight.callsign,
                  timestamp: Date.now(),
                  type: eventType,
                  title,
                  message: msg,
                  oldValue: oldVal,
                  newValue: newVal,
                };

                setAlertEvents((prev) => [newEvt, ...prev.slice(0, 9)]);

                return {
                  ...rule,
                  lastKnownAltitude: matchedFlight.altitude,
                  lastKnownStatus: matchedFlight.status,
                };
              }

              return rule;
            });

            return updatedAny ? newRules : currentRules;
          });
        }
      }
    } catch (err) {
      console.warn('Flight radar fetch error:', err);
    } finally {
      setIsLoadingFlights(false);
    }
  }, []);

  // Poll flights periodically every 15 seconds
  useEffect(() => {
    fetchLiveFlights();
    const interval = setInterval(fetchLiveFlights, 15000);
    return () => clearInterval(interval);
  }, [fetchLiveFlights]);

  // Measurement tool state
  const [measurePoints, setMeasurePoints] = useState<Coordinates[]>([]);
  const totalMeasurementDistance = useMemo(() => {
    if (measurePoints.length < 2) return 0;
    let dist = 0;
    for (let i = 0; i < measurePoints.length - 1; i++) {
      dist += calculateHaversineDistance(measurePoints[i], measurePoints[i + 1]);
    }
    return dist;
  }, [measurePoints]);

  // Route State
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);

  // Handle Geolocation
  const handleLocateUser = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const userCoords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setCenter(userCoords);
        setZoom(15);
        setSelectedLocation(userCoords);
        setSelectedLocationName('Your Current Location');
        setIsLocating(false);
      },
      (err) => {
        console.warn('Geolocation error:', err);
        setIsLocating(false);
        alert('Could not access current location. Please check browser permissions.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Map Click Handler
  const handleMapClick = async (coords: Coordinates) => {
    if (activeTool === 'measure') {
      setMeasurePoints((prev) => [...prev, coords]);
      return;
    }

    if (activeTool === 'add-marker') {
      setAddMarkerCoords(coords);
      return;
    }

    // Default: Inspect location
    setSelectedLocation(coords);
    const locationName = await reverseGeocodeNominatim(coords);
    setSelectedLocationName(locationName);
    setDetailCoords(coords);
    setDetailMarker(null);
    setDetailName(locationName);
    setSelectedFlight(null);
  };

  // Marker Click Handler
  const handleMarkerClick = (marker: MapMarker) => {
    setDetailMarker(marker);
    setDetailCoords(marker.position);
    setDetailName(marker.title);
    setCenter(marker.position);
    setSelectedFlight(null);
  };

  // Flight Click Handler
  const handleFlightClick = (flight: FlightData) => {
    setSelectedFlight(flight);
    setCenter({ lat: flight.lat, lng: flight.lng });
    setDetailCoords(null);
    setDetailMarker(null);
  };

  // Save new custom marker
  const handleSaveMarker = (data: Omit<MapMarker, 'id' | 'createdAt'>) => {
    const newMarker: MapMarker = {
      ...data,
      id: `marker-${Date.now()}`,
      createdAt: Date.now(),
    };
    setMarkers((prev) => [newMarker, ...prev]);
    setAddMarkerCoords(null);
    setActiveTool('saved');
  };

  // Delete marker
  const handleDeleteMarker = (id: string) => {
    setMarkers((prev) => prev.filter((m) => m.id !== id));
    if (detailMarker?.id === id) {
      setDetailMarker(null);
      setDetailCoords(null);
    }
  };

  // Calculate Route via OSRM with fallback
  const handleCalculateRoute = async (
    start: Coordinates,
    end: Coordinates,
    startName: string,
    endName: string
  ) => {
    try {
      // Fetch OSRM Route
      const url = `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson&steps=true`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('OSRM Route service error');
      const data = await res.json();

      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        const coordinates: Coordinates[] = route.geometry.coordinates.map((pt: [number, number]) => ({
          lng: pt[0],
          lat: pt[1],
        }));

        const instructions: string[] = route.legs[0]?.steps?.map((s: any) => s.maneuver.instruction || s.name) || [
          `Depart from ${startName}`,
          `Head towards destination`,
          `Arrive at ${endName}`,
        ];

        setRouteInfo({
          distanceKm: route.distance / 1000,
          durationMinutes: route.duration / 60,
          waypoints: coordinates,
          instructions: instructions.length > 0 ? instructions : [`Drive to destination (${(route.distance / 1000).toFixed(1)} km)`],
        });
      }
    } catch (err) {
      console.warn('OSRM routing failed, calculating direct path:', err);
      // Direct interpolation fallback
      const distM = calculateHaversineDistance(start, end);
      setRouteInfo({
        distanceKm: distM / 1000,
        durationMinutes: (distM / 1000 / 45) * 60, // estimate at 45km/h
        waypoints: [start, end],
        instructions: [
          `Start from ${startName}`,
          `Travel directly ${(distM / 1000).toFixed(1)} km to destination`,
          `Arrive at ${endName}`,
        ],
      });
    }
  };

  // Toggle alert rule for flight (from Sidebar quick toggle)
  const handleToggleAlertRule = (flight: FlightData) => {
    setFlightAlerts((prev) => {
      const exists = prev.find((r) => r.flightId === flight.id);
      if (exists) {
        return prev.filter((r) => r.flightId !== flight.id);
      } else {
        const newRule: FlightAlertRule = {
          flightId: flight.id,
          callsign: flight.callsign,
          aircraftType: flight.aircraftType,
          alertOnAltitudeChange: true,
          altitudeThresholdFeet: 500,
          alertOnStatusChange: true,
          lastKnownAltitude: flight.altitude,
          lastKnownStatus: flight.status,
          createdAt: Date.now(),
        };
        return [...prev, newRule];
      }
    });
  };

  // Save/Update alert rule (from FlightDetailModal)
  const handleSaveAlertRule = (rule: FlightAlertRule) => {
    setFlightAlerts((prev) => {
      const filtered = prev.filter((r) => r.flightId !== rule.flightId);
      return [...filtered, rule];
    });
  };

  // Remove alert rule
  const handleRemoveAlertRule = (flightId: string) => {
    setFlightAlerts((prev) => prev.filter((r) => r.flightId !== flightId));
  };

  // Dismiss alert toast
  const handleDismissAlert = (id: string) => {
    setAlertEvents((prev) => prev.filter((e) => e.id !== id));
  };

  // Focus flight from alert toast
  const handleViewAlertFlight = (flightId: string, callsign: string) => {
    const flight = flights.find((f) => f.id === flightId || f.callsign === callsign);
    if (flight) {
      handleFlightClick(flight);
    }
  };

  return (
    <div className="relative w-full h-full bg-slate-950 overflow-hidden font-sans">
      {/* Top Navigation & Controls */}
      <Navbar
        onSelectLocation={(coords, zoomLevel, name) => {
          setCenter(coords);
          if (zoomLevel) setZoom(zoomLevel);
          setSelectedLocation(coords);
          setSelectedLocationName(name);
          setDetailCoords(coords);
          setDetailMarker(null);
          setDetailName(name);
          setSelectedFlight(null);
        }}
        onLocateUser={handleLocateUser}
        isLocating={isLocating}
        activeTool={activeTool}
        setActiveTool={setActiveTool}
        mapTheme={mapTheme}
        setMapTheme={setMapTheme}
        savedCount={markers.length}
        showFlights={showFlights}
        setShowFlights={setShowFlights}
        flightsCount={flights.length}
        isLoadingFlights={isLoadingFlights}
      />

      {/* Main Map Viewport */}
      <main className="w-full h-full">
        {mapProvider === 'google' && googleApiKey ? (
          <MapGoogle
            apiKey={googleApiKey}
            center={center}
            zoom={zoom}
            markers={markers}
            selectedLocation={selectedLocation}
            selectedLocationName={selectedLocationName}
            activeTool={activeTool}
            onMapClick={handleMapClick}
            onMarkerClick={handleMarkerClick}
            routeInfo={routeInfo}
            flights={flights}
            showFlights={showFlights}
            selectedFlight={selectedFlight}
            onFlightClick={handleFlightClick}
          />
        ) : (
          <MapLeaflet
            center={center}
            zoom={zoom}
            markers={markers}
            selectedLocation={selectedLocation}
            selectedLocationName={selectedLocationName}
            theme={mapTheme}
            activeTool={activeTool}
            measurePoints={measurePoints}
            onMapClick={handleMapClick}
            onMarkerClick={handleMarkerClick}
            routeInfo={routeInfo}
            flights={flights}
            showFlights={showFlights}
            selectedFlight={selectedFlight}
            onFlightClick={handleFlightClick}
          />
        )}
      </main>

      {/* Sidebar Tool Drawer */}
      <Sidebar
        activeTool={activeTool}
        onClose={() => setActiveTool('none')}
        markers={markers}
        onFlyToLocation={(coords, zoomLevel, name) => {
          setCenter(coords);
          if (zoomLevel) setZoom(zoomLevel);
          setSelectedLocation(coords);
          setSelectedLocationName(name);
        }}
        onDeleteMarker={handleDeleteMarker}
        onImportMarkers={(imported) => setMarkers((prev) => [...imported, ...prev])}
        measurePoints={measurePoints}
        totalMeasurementDistance={totalMeasurementDistance}
        onClearMeasurement={() => setMeasurePoints([])}
        routeInfo={routeInfo}
        onCalculateRoute={handleCalculateRoute}
        onClearRoute={() => setRouteInfo(null)}
        mapTheme={mapTheme}
        setMapTheme={setMapTheme}
        mapProvider={mapProvider}
        setMapProvider={setMapProvider}
        googleApiKey={googleApiKey}
        setGoogleApiKey={(key) => {
          setGoogleApiKey(key);
          localStorage.setItem('gmaps_api_key', key);
        }}
        showFlights={showFlights}
        setShowFlights={setShowFlights}
        flights={flights}
        onSelectFlight={handleFlightClick}
        onRefreshFlights={fetchLiveFlights}
        isLoadingFlights={isLoadingFlights}
        flightAlerts={flightAlerts}
        onToggleAlertRule={handleToggleAlertRule}
        alertEvents={alertEvents}
      />

      {/* Flight Detail Inspection Modal */}
      {selectedFlight && (
        <FlightDetailModal
          flight={selectedFlight}
          onClose={() => setSelectedFlight(null)}
          alertRule={flightAlerts.find((r) => r.flightId === selectedFlight.id)}
          onSaveAlertRule={handleSaveAlertRule}
          onRemoveAlertRule={handleRemoveAlertRule}
        />
      )}

      {/* Place Inspection & Detail Modal */}
      {detailCoords && activeTool !== 'measure' && !selectedFlight && (
        <PlaceDetailModal
          marker={detailMarker}
          coords={detailCoords}
          locationName={detailName}
          onClose={() => {
            setDetailCoords(null);
            setDetailMarker(null);
          }}
          onSaveAsPin={(coords) => {
            setAddMarkerCoords(coords);
          }}
          onGetDirections={(destCoords, name) => {
            setActiveTool('route');
          }}
        />
      )}

      {/* Add Custom Marker Modal */}
      {addMarkerCoords && (
        <AddMarkerModal
          coords={addMarkerCoords}
          onSave={handleSaveMarker}
          onClose={() => setAddMarkerCoords(null)}
        />
      )}

      {/* Live Flight Alert Toast Notifications */}
      <FlightAlertToast
        alerts={alertEvents}
        onDismiss={handleDismissAlert}
        onViewFlight={handleViewAlertFlight}
      />

      {/* Bottom Coordinates & Status Overlay */}
      <BottomBar center={center} zoom={zoom} activeTool={activeTool} theme={mapTheme} />
    </div>
  );
}

export default App;

