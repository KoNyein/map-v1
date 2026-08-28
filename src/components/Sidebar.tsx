import React, { useState } from 'react';
import {
  X,
  Compass,
  Ruler,
  Bookmark,
  Layers,
  Trash2,
  Navigation2,
  Share2,
  Download,
  Upload,
  RotateCcw,
  Sparkles,
  ChevronRight,
  MapPin,
  Clock,
  Car,
  Bike,
  Footprints,
  Check,
  Plane,
  Radio,
  Search,
  RefreshCw,
  Gauge,
  ArrowUpRight,
  Bell,
} from 'lucide-react';
import { Coordinates, MapMarker, MapTheme, RouteInfo, MapProvider, FlightData, FlightAlertRule, FlightAlertEvent } from '../types';
import { formatDistance, formatCoordinates, calculateHaversineDistance, searchNominatim } from '../utils/geo';

interface SidebarProps {
  activeTool: 'none' | 'measure' | 'add-marker' | 'route' | 'saved' | 'layers';
  onClose: () => void;
  // Markers & Saved Places
  markers: MapMarker[];
  onFlyToLocation: (coords: Coordinates, zoom?: number, name?: string) => void;
  onDeleteMarker: (id: string) => void;
  onImportMarkers: (imported: MapMarker[]) => void;
  // Measurement
  measurePoints: Coordinates[];
  totalMeasurementDistance: number;
  onClearMeasurement: () => void;
  // Routing
  routeInfo: RouteInfo | null;
  onCalculateRoute: (start: Coordinates, end: Coordinates, startName: string, endName: string) => void;
  onClearRoute: () => void;
  // Layers & Theme
  mapTheme: MapTheme;
  setMapTheme: (theme: MapTheme) => void;
  mapProvider: MapProvider;
  setMapProvider: (provider: MapProvider) => void;
  googleApiKey: string;
  setGoogleApiKey: (key: string) => void;
  // Flight Radar
  showFlights: boolean;
  setShowFlights: (show: boolean) => void;
  flights: FlightData[];
  onSelectFlight?: (flight: FlightData) => void;
  onRefreshFlights?: () => void;
  isLoadingFlights?: boolean;
  flightAlerts?: FlightAlertRule[];
  onToggleAlertRule?: (flight: FlightData) => void;
  alertEvents?: FlightAlertEvent[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTool,
  onClose,
  markers,
  onFlyToLocation,
  onDeleteMarker,
  onImportMarkers,
  measurePoints,
  totalMeasurementDistance,
  onClearMeasurement,
  routeInfo,
  onCalculateRoute,
  onClearRoute,
  mapTheme,
  setMapTheme,
  mapProvider,
  setMapProvider,
  googleApiKey,
  setGoogleApiKey,
  showFlights,
  setShowFlights,
  flights,
  onSelectFlight,
  onRefreshFlights,
  isLoadingFlights = false,
  flightAlerts = [],
  onToggleAlertRule,
  alertEvents = [],
}) => {
  // Routing State
  const [routeOriginQuery, setRouteOriginQuery] = useState('');
  const [routeDestQuery, setRouteDestQuery] = useState('');
  const [originCoords, setOriginCoords] = useState<Coordinates | null>(null);
  const [destCoords, setDestCoords] = useState<Coordinates | null>(null);
  const [travelMode, setTravelMode] = useState<'driving' | 'cycling' | 'walking'>('driving');
  const [isCalculatingRoute, setIsCalculatingRoute] = useState(false);
  const [searchSavedQuery, setSearchSavedQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [copiedCoords, setCopiedCoords] = useState<string | null>(null);
  const [flightSearchQuery, setFlightSearchQuery] = useState('');
  const [selectedAircraftModelFilter, setSelectedAircraftModelFilter] = useState<string>('all');

  if (activeTool === 'none') return null;

  // Handle route form submit
  const handleRouteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!routeOriginQuery.trim() || !routeDestQuery.trim()) return;

    setIsCalculatingRoute(true);
    try {
      let start = originCoords;
      let end = destCoords;

      if (!start) {
        const startResults = await searchNominatim(routeOriginQuery);
        if (startResults.length > 0) start = startResults[0].position;
      }

      if (!end) {
        const endResults = await searchNominatim(routeDestQuery);
        if (endResults.length > 0) end = endResults[0].position;
      }

      if (start && end) {
        onCalculateRoute(start, end, routeOriginQuery, routeDestQuery);
      } else {
        alert('Could not find one or both locations. Please try more specific terms.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsCalculatingRoute(false);
    }
  };

  // Export Saved Pins as JSON
  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(markers, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `map_v1_pins_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import Pins from JSON
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], 'UTF-8');
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed)) {
            onImportMarkers(parsed);
          }
        } catch (error) {
          alert('Invalid JSON file format');
        }
      };
    }
  };

  const filteredMarkers = markers.filter((m) => {
    const matchesSearch =
      m.title.toLowerCase().includes(searchSavedQuery.toLowerCase()) ||
      (m.description && m.description.toLowerCase().includes(searchSavedQuery.toLowerCase()));
    const matchesCategory = selectedCategoryFilter === 'all' || m.category === selectedCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <aside
      id="app-sidebar"
      className="absolute top-18 bottom-6 left-3 w-88 md:w-96 bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-2xl z-[1000] flex flex-col overflow-hidden text-slate-200 transition-all duration-300 pointer-events-auto"
    >
      {/* Sidebar Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-800 bg-slate-950/40">
        <div className="flex items-center gap-2">
          {activeTool === 'route' && <Compass className="w-5 h-5 text-sky-400" />}
          {activeTool === 'measure' && <Ruler className="w-5 h-5 text-emerald-400" />}
          {activeTool === 'saved' && <Bookmark className="w-5 h-5 text-indigo-400" />}
          {activeTool === 'layers' && <Layers className="w-5 h-5 text-purple-400" />}
          {activeTool === 'add-marker' && <MapPin className="w-5 h-5 text-amber-400" />}
          <h2 className="font-semibold text-sm capitalize">
            {activeTool === 'route' && 'Directions & Navigation'}
            {activeTool === 'measure' && 'Distance Measurement'}
            {activeTool === 'saved' && 'Saved Places & Markers'}
            {activeTool === 'layers' && 'Map Layers & Settings'}
            {activeTool === 'add-marker' && 'Add Custom Pin'}
          </h2>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Sidebar Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* DIRECTIONS / ROUTING TAB */}
        {activeTool === 'route' && (
          <div className="space-y-4">
            {/* Travel Mode Selector */}
            <div className="grid grid-cols-3 gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setTravelMode('driving')}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  travelMode === 'driving' ? 'bg-sky-500 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Car className="w-3.5 h-3.5" /> Driving
              </button>
              <button
                type="button"
                onClick={() => setTravelMode('cycling')}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  travelMode === 'cycling' ? 'bg-sky-500 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Bike className="w-3.5 h-3.5" /> Cycling
              </button>
              <button
                type="button"
                onClick={() => setTravelMode('walking')}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  travelMode === 'walking' ? 'bg-sky-500 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Footprints className="w-3.5 h-3.5" /> Walking
              </button>
            </div>

            {/* Route Query Inputs */}
            <form onSubmit={handleRouteSubmit} className="space-y-2.5">
              <div className="relative">
                <div className="absolute left-3 top-3 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-500/20" />
                <input
                  type="text"
                  value={routeOriginQuery}
                  onChange={(e) => {
                    setRouteOriginQuery(e.target.value);
                    setOriginCoords(null);
                  }}
                  placeholder="Starting point / Origin"
                  className="w-full bg-slate-950/60 border border-slate-700/80 rounded-xl pl-8 pr-3 py-2 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="relative">
                <div className="absolute left-3 top-3 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-rose-500/20" />
                <input
                  type="text"
                  value={routeDestQuery}
                  onChange={(e) => {
                    setRouteDestQuery(e.target.value);
                    setDestCoords(null);
                  }}
                  placeholder="Destination"
                  className="w-full bg-slate-950/60 border border-slate-700/80 rounded-xl pl-8 pr-3 py-2 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  disabled={isCalculatingRoute || !routeOriginQuery || !routeDestQuery}
                  className="flex-1 bg-sky-500 hover:bg-sky-600 disabled:opacity-50 text-white text-xs font-semibold py-2 px-3 rounded-xl transition-all shadow-md shadow-sky-500/25 flex items-center justify-center gap-1.5"
                >
                  {isCalculatingRoute ? (
                    'Calculating...'
                  ) : (
                    <>
                      <Navigation2 className="w-3.5 h-3.5" /> Find Best Route
                    </>
                  )}
                </button>

                {routeInfo && (
                  <button
                    type="button"
                    onClick={onClearRoute}
                    className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors"
                    title="Clear Route"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>
            </form>

            {/* Route Summary */}
            {routeInfo && (
              <div className="bg-slate-950/70 border border-sky-500/30 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-sky-400" />
                    <div>
                      <div className="text-xs font-semibold text-slate-200">
                        {Math.round(routeInfo.durationMinutes)} mins
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {routeInfo.distanceKm.toFixed(1)} km total distance
                      </div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] font-semibold rounded-full border border-emerald-500/30">
                    Fastest Route
                  </span>
                </div>

                {/* Step Instructions */}
                <div>
                  <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Step-by-step guidance
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {routeInfo.instructions.map((step, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                        <div className="w-4 h-4 rounded-full bg-slate-800 text-sky-400 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                          {idx + 1}
                        </div>
                        <div className="leading-relaxed">{step}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* MEASUREMENT TOOL TAB */}
        {activeTool === 'measure' && (
          <div className="space-y-4">
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-300 leading-relaxed">
              💡 <strong>How to measure:</strong> Click anywhere on the map to place measurement points. You can add
              multiple points to calculate path length.
            </div>

            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="text-xs text-slate-400">Total Measured Distance</div>
              <div className="text-2xl font-bold text-emerald-400 tracking-tight">
                {formatDistance(totalMeasurementDistance)}
              </div>
              <div className="text-xs text-slate-400">{measurePoints.length} points placed</div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={onClearMeasurement}
                disabled={measurePoints.length === 0}
                className="flex-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-xs font-semibold py-2 px-3 rounded-xl transition-colors flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Points
              </button>
            </div>
          </div>
        )}

        {/* ADD MARKER TAB */}
        {activeTool === 'add-marker' && (
          <div className="space-y-3">
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-300 leading-relaxed">
              📍 <strong>Drop Pin Mode Active:</strong> Click anywhere on the map to add a custom pin with name, tags,
              and color.
            </div>
            <div className="text-xs text-slate-400 leading-relaxed">
              You can also click on search results to save places directly into your collection.
            </div>
          </div>
        )}

        {/* SAVED PLACES TAB */}
        {activeTool === 'saved' && (
          <div className="space-y-3">
            {/* Search & Category Filter */}
            <input
              type="text"
              value={searchSavedQuery}
              onChange={(e) => setSearchSavedQuery(e.target.value)}
              placeholder="Search saved pins..."
              className="w-full bg-slate-950/60 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
            />

            <div className="flex gap-1 overflow-x-auto pb-1 text-xs">
              {['all', 'favorite', 'poi', 'custom'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategoryFilter(cat)}
                  className={`px-2.5 py-1 rounded-lg capitalize whitespace-nowrap transition-colors ${
                    selectedCategoryFilter === cat
                      ? 'bg-indigo-600 text-white font-medium'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Action Bar (Export/Import) */}
            <div className="flex gap-2 py-1">
              <button
                onClick={handleExportJSON}
                disabled={markers.length === 0}
                className="flex-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 text-xs py-1.5 px-2 rounded-lg flex items-center justify-center gap-1 transition-colors"
              >
                <Download className="w-3 h-3" /> Export JSON
              </button>

              <label className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs py-1.5 px-2 rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-colors">
                <Upload className="w-3 h-3" /> Import JSON
                <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
              </label>
            </div>

            {/* Markers List */}
            {filteredMarkers.length > 0 ? (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {filteredMarkers.map((marker) => (
                  <div
                    key={marker.id}
                    className="p-3 bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800 rounded-xl transition-all group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        onClick={() => onFlyToLocation(marker.position, 15, marker.title)}
                        className="text-left flex-1"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                            style={{
                              backgroundColor:
                                marker.color || (marker.category === 'favorite' ? '#ec4899' : '#3b82f6'),
                            }}
                          />
                          <span className="font-semibold text-xs text-slate-200 group-hover:text-sky-400 transition-colors">
                            {marker.title}
                          </span>
                        </div>
                        {marker.description && (
                          <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{marker.description}</p>
                        )}
                        <div className="text-[10px] text-slate-500 font-mono mt-1">
                          {formatCoordinates(marker.position)}
                        </div>
                      </button>

                      <button
                        onClick={() => onDeleteMarker(marker.id)}
                        className="text-slate-500 hover:text-rose-400 p-1 transition-colors"
                        title="Delete Marker"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-slate-400">
                No saved markers found. Click on the map or use the Add Pin tool to create one!
              </div>
            )}
          </div>
        )}

        {/* LAYERS & SETTINGS TAB */}
        {activeTool === 'layers' && (
          <div className="space-y-4">
            {/* Map Theme Selection */}
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Basemap Theme
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'dark', name: 'Dark Theme', desc: 'Sleek night layout' },
                  { id: 'standard', name: 'Standard', desc: 'OpenStreetMap' },
                  { id: 'satellite', name: 'Satellite', desc: 'High-res aerial' },
                  { id: 'terrain', name: 'Topographic', desc: 'Elevation & trails' },
                  { id: 'voyager', name: 'Voyager', desc: 'Light urban view' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setMapTheme(t.id as MapTheme)}
                    className={`text-left p-2.5 rounded-xl border text-xs transition-all ${
                      mapTheme === t.id
                        ? 'bg-purple-600/20 border-purple-500 text-purple-200 ring-1 ring-purple-500/50'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="font-semibold">{t.name}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Provider Settings */}
            <div className="border-t border-slate-800 pt-3">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Map Rendering Engine
              </label>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-2.5 bg-slate-950/60 border border-slate-800 rounded-xl">
                  <div>
                    <div className="text-xs font-medium text-slate-200">OpenStreetMap / CARTO</div>
                    <div className="text-[10px] text-slate-400">Zero API key required, global coverage</div>
                  </div>
                  <input
                    type="radio"
                    name="provider"
                    checked={mapProvider === 'osm'}
                    onChange={() => setMapProvider('osm')}
                    className="accent-sky-500"
                  />
                </div>

                <div className="flex items-center justify-between p-2.5 bg-slate-950/60 border border-slate-800 rounded-xl">
                  <div>
                    <div className="text-xs font-medium text-slate-200">Google Maps Platform</div>
                    <div className="text-[10px] text-slate-400">Advanced markers & Google services</div>
                  </div>
                  <input
                    type="radio"
                    name="provider"
                    checked={mapProvider === 'google'}
                    onChange={() => setMapProvider('google')}
                    className="accent-sky-500"
                  />
                </div>
              </div>

              {mapProvider === 'google' && (
                <div className="mt-3 space-y-1.5">
                  <label className="text-[11px] text-slate-400">Google Maps API Key / Demo Key:</label>
                  <input
                    type="text"
                    value={googleApiKey}
                    onChange={(e) => setGoogleApiKey(e.target.value)}
                    placeholder="AIzaSy... (or leave blank to use Demo)"
                    className="w-full bg-slate-950/80 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                  />
                  <p className="text-[10px] text-slate-400">
                    Get a demo key without billing setup at{' '}
                    <a
                      href="https://mapsplatform.google.com/maps-demo-key?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                      target="_blank"
                      rel="noreferrer"
                      className="text-sky-400 underline"
                    >
                      Maps Demo Key
                    </a>
                  </p>
                </div>
              )}
            </div>

            {/* Flight Radar 24 Live Layer Controls */}
            <div className="border-t border-slate-800 pt-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <Plane className="w-4 h-4 text-amber-400" />
                  <label className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
                    Flight Radar Layer
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  {onRefreshFlights && (
                    <button
                      onClick={onRefreshFlights}
                      title="Refresh Flights"
                      className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFlights ? 'animate-spin text-amber-400' : ''}`} />
                    </button>
                  )}
                  {/* Master Switch (Hide / Unhide) */}
                  <button
                    onClick={() => setShowFlights(!showFlights)}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${
                      showFlights ? 'bg-amber-500' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                        showFlights ? 'translate-x-4' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 mb-2.5">
                Real-time Flightradar24 / OpenSky aircraft telemetry with directional vectors, flight speed, and altitude.
              </p>

              {showFlights && (
                <div className="space-y-2.5 bg-slate-950/70 p-3 rounded-xl border border-slate-800">
                  {/* Flight Search Input for Callsign or Aircraft Model */}
                  <div className="space-y-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={flightSearchQuery}
                        onChange={(e) => setFlightSearchQuery(e.target.value)}
                        placeholder="Search callsign (HVN616) or model (A321, B787)..."
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-7 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 placeholder:text-slate-500"
                      />
                      {flightSearchQuery && (
                        <button
                          onClick={() => setFlightSearchQuery('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    {/* Quick Aircraft Model Filter Chips */}
                    <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[10px] scrollbar-thin">
                      {['all', 'A321', 'A350', 'B787', 'B777', 'B737', 'ATR'].map((model) => (
                        <button
                          key={model}
                          onClick={() => setSelectedAircraftModelFilter(model)}
                          className={`px-2 py-0.5 rounded-full font-medium whitespace-nowrap transition-colors ${
                            selectedAircraftModelFilter === model
                              ? 'bg-amber-500 text-slate-950 font-bold'
                              : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
                          }`}
                        >
                          {model === 'all' ? 'All Models' : model}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Filtered Flight List */}
                  <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
                    {flights
                      .filter((f) => {
                        // Filter by aircraft model pill
                        if (
                          selectedAircraftModelFilter !== 'all' &&
                          !f.aircraftType.toLowerCase().includes(selectedAircraftModelFilter.toLowerCase())
                        ) {
                          return false;
                        }

                        // Filter by search query (callsign or aircraft model or route)
                        if (!flightSearchQuery.trim()) return true;
                        const q = flightSearchQuery.toLowerCase();
                        return (
                          f.callsign.toLowerCase().includes(q) ||
                          f.aircraftType.toLowerCase().includes(q) ||
                          f.airline.toLowerCase().includes(q) ||
                          f.origin.toLowerCase().includes(q) ||
                          f.destination.toLowerCase().includes(q)
                        );
                      })
                      .slice(0, 20)
                      .map((f) => {
                        const isMonitored = flightAlerts.some((a) => a.flightId === f.id);

                        return (
                          <div
                            key={f.id}
                            className="p-2 bg-slate-900/80 hover:bg-slate-800 border border-slate-800/80 hover:border-amber-500/50 rounded-lg transition-all flex items-center justify-between group"
                          >
                            <div
                              onClick={() => {
                                if (onSelectFlight) onSelectFlight(f);
                                onFlyToLocation({ lat: f.lat, lng: f.lng }, 10, f.callsign);
                              }}
                              className="flex items-center gap-2 cursor-pointer flex-1 min-w-0"
                            >
                              <div className="w-6 h-6 rounded bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                                <Plane className="w-3.5 h-3.5" style={{ transform: `rotate(${f.heading - 45}deg)` }} />
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold text-xs text-slate-200 group-hover:text-amber-300 truncate">
                                    {f.callsign}
                                  </span>
                                  <span className="px-1.5 py-0.2 bg-slate-800 border border-slate-700 text-sky-300 font-mono text-[9px] rounded font-semibold shrink-0">
                                    {f.aircraftType}
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-400 truncate">
                                  {f.origin} &rarr; {f.destination}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 pl-2 shrink-0">
                              <div className="text-right">
                                <div className="text-[10px] font-mono font-bold text-sky-400">
                                  {f.altitude > 0 ? `${f.altitude.toLocaleString()}ft` : 'Ground'}
                                </div>
                                <div className="text-[9px] text-slate-500 font-mono">
                                  {f.speed} kts
                                </div>
                              </div>

                              {onToggleAlertRule && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onToggleAlertRule(f);
                                  }}
                                  title={isMonitored ? 'Disable Altitude/Status Alert' : 'Enable Altitude/Status Alert'}
                                  className={`p-1.5 rounded-lg border transition-all ${
                                    isMonitored
                                      ? 'bg-amber-500/20 text-amber-400 border-amber-500/50'
                                      : 'bg-slate-950/60 text-slate-500 hover:text-slate-300 border-slate-800'
                                  }`}
                                >
                                  <Bell className={`w-3.5 h-3.5 ${isMonitored ? 'fill-amber-400' : ''}`} />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>

                  {/* Monitored Flight Alerts Summary */}
                  {flightAlerts.length > 0 && (
                    <div className="pt-2 border-t border-slate-800">
                      <div className="flex items-center justify-between text-[11px] text-slate-300 font-semibold mb-1">
                        <span className="flex items-center gap-1 text-amber-400">
                          <Bell className="w-3 h-3 fill-amber-400" /> Monitored Flights ({flightAlerts.length})
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {flightAlerts.map((rule) => (
                          <span
                            key={rule.flightId}
                            onClick={() => {
                              const found = flights.find((fl) => fl.id === rule.flightId);
                              if (found && onSelectFlight) {
                                onSelectFlight(found);
                                onFlyToLocation({ lat: found.lat, lng: found.lng }, 10, found.callsign);
                              }
                            }}
                            className="cursor-pointer px-2 py-0.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-[10px] rounded-md font-mono flex items-center gap-1"
                          >
                            <span>{rule.callsign}</span>
                            <span className="text-[9px] text-amber-400/80">({rule.aircraftType})</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
