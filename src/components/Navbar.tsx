import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  MapPin,
  Compass,
  Navigation,
  Ruler,
  Layers,
  Bookmark,
  Sparkles,
  Globe,
  X,
  Loader2,
  Plane,
} from 'lucide-react';
import { SearchResult, Coordinates, MapTheme } from '../types';
import { searchNominatim, PRESET_LOCATIONS } from '../utils/geo';

interface NavbarProps {
  onSelectLocation: (coords: Coordinates, zoom?: number, name?: string) => void;
  onLocateUser: () => void;
  isLocating: boolean;
  activeTool: 'none' | 'measure' | 'add-marker' | 'route' | 'saved' | 'layers';
  setActiveTool: (tool: 'none' | 'measure' | 'add-marker' | 'route' | 'saved' | 'layers') => void;
  mapTheme: MapTheme;
  setMapTheme: (theme: MapTheme) => void;
  savedCount: number;
  showFlights: boolean;
  setShowFlights: (show: boolean) => void;
  flightsCount?: number;
  isLoadingFlights?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  onSelectLocation,
  onLocateUser,
  isLocating,
  activeTool,
  setActiveTool,
  mapTheme,
  setMapTheme,
  savedCount,
  showFlights,
  setShowFlights,
  flightsCount = 0,
  isLoadingFlights = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Debounced search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      const results = await searchNominatim(searchQuery);
      setSearchResults(results);
      setIsSearching(false);
      setShowDropdown(true);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Click outside to close search dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectResult = (result: SearchResult) => {
    onSelectLocation(result.position, 14, result.name);
    setSearchQuery(result.name);
    setShowDropdown(false);
  };

  return (
    <header className="absolute top-3 left-3 right-3 z-[1000] flex flex-col md:flex-row items-center justify-between gap-2.5 pointer-events-none">
      {/* Brand & Search Container */}
      <div className="flex items-center gap-2 w-full md:w-auto pointer-events-auto">
        {/* App Logo & Name */}
        <div className="flex items-center gap-2.5 bg-slate-900/90 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-700/60 shadow-xl">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center shadow-md shadow-sky-500/20">
            <Compass className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm tracking-tight text-white">Map V1</span>
              <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-400 border border-sky-500/30">
                PRO
              </span>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative flex-1 md:w-80 lg:w-96" ref={dropdownRef}>
          <div className="flex items-center bg-slate-900/90 backdrop-blur-md border border-slate-700/60 rounded-xl px-3 py-2 shadow-xl focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20 transition-all">
            <Search className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setShowDropdown(true)}
              placeholder="Search cities, places, addresses..."
              className="bg-transparent border-none outline-none text-sm text-slate-100 placeholder-slate-400 w-full"
            />
            {isSearching ? (
              <Loader2 className="w-4 h-4 text-sky-400 animate-spin flex-shrink-0" />
            ) : searchQuery ? (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults([]);
                }}
                className="text-slate-400 hover:text-slate-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            ) : null}
          </div>

          {/* Search Dropdown Results */}
          {showDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden max-h-80 overflow-y-auto">
              {searchResults.length > 0 ? (
                <div className="py-1 divide-y divide-slate-800">
                  {searchResults.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleSelectResult(item)}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-slate-800/80 transition-colors flex items-start gap-2.5 group"
                    >
                      <MapPin className="w-4 h-4 text-sky-400 mt-0.5 flex-shrink-0 group-hover:scale-110 transition-transform" />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-slate-200 truncate">{item.name}</div>
                        <div className="text-xs text-slate-400 truncate">{item.displayName}</div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : searchQuery && !isSearching ? (
                <div className="px-4 py-3 text-center text-xs text-slate-400">
                  No locations found for "{searchQuery}"
                </div>
              ) : (
                <div className="p-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-2 py-1 flex items-center gap-1.5">
                    <Globe className="w-3 h-3 text-sky-400" /> Popular Destinations
                  </div>
                  <div className="grid grid-cols-2 gap-1 mt-1">
                    {PRESET_LOCATIONS.map((loc) => (
                      <button
                        key={loc.name}
                        onClick={() => {
                          onSelectLocation(loc.coords, loc.zoom, loc.name);
                          setSearchQuery(loc.name);
                          setShowDropdown(false);
                        }}
                        className="text-left px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800 rounded-lg transition-colors truncate"
                      >
                        {loc.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Action Tool Controls */}
      <div className="flex items-center gap-1.5 bg-slate-900/90 backdrop-blur-md px-2 py-1.5 rounded-xl border border-slate-700/60 shadow-xl pointer-events-auto overflow-x-auto max-w-full">
        {/* Locate Me */}
        <button
          onClick={onLocateUser}
          title="Locate My Position"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            isLocating
              ? 'bg-sky-500/20 text-sky-400 animate-pulse'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Navigation className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">My Location</span>
        </button>

        <div className="w-[1px] h-4 bg-slate-700 mx-0.5" />

        {/* Route Planner */}
        <button
          onClick={() => setActiveTool(activeTool === 'route' ? 'none' : 'route')}
          title="Plan Route"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            activeTool === 'route'
              ? 'bg-sky-500 text-white shadow-md shadow-sky-500/25'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          <span>Directions</span>
        </button>

        {/* Measure Distance */}
        <button
          onClick={() => setActiveTool(activeTool === 'measure' ? 'none' : 'measure')}
          title="Measure Distance"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            activeTool === 'measure'
              ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/25'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Ruler className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Measure</span>
        </button>

        {/* Add Custom Marker */}
        <button
          onClick={() => setActiveTool(activeTool === 'add-marker' ? 'none' : 'add-marker')}
          title="Click map to drop marker"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            activeTool === 'add-marker'
              ? 'bg-amber-500 text-white shadow-md shadow-amber-500/25'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Add Pin</span>
        </button>

        {/* Saved Places */}
        <button
          onClick={() => setActiveTool(activeTool === 'saved' ? 'none' : 'saved')}
          title="Saved Places & Pins"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all relative ${
            activeTool === 'saved'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Saved</span>
          {savedCount > 0 && (
            <span className="px-1.5 py-0.2 bg-sky-500 text-white text-[10px] font-bold rounded-full ml-0.5">
              {savedCount}
            </span>
          )}
        </button>

        {/* Flight Radar 24 Layer Toggle */}
        <button
          onClick={() => setShowFlights(!showFlights)}
          title={showFlights ? 'Hide Flight Radar Layer' : 'Show Flight Radar Layer'}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all relative ${
            showFlights
              ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/30'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          {isLoadingFlights ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-300" />
          ) : (
            <Plane className={`w-3.5 h-3.5 ${showFlights ? 'rotate-45' : ''}`} />
          )}
          <span>Flights</span>
          {showFlights && flightsCount > 0 && (
            <span className="px-1.5 py-0.2 bg-slate-950 text-amber-300 text-[10px] font-mono font-bold rounded-full ml-0.5 border border-amber-400/40">
              {flightsCount}
            </span>
          )}
          {showFlights && (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
          )}
        </button>

        {/* Layers & Themes */}
        <button
          onClick={() => setActiveTool(activeTool === 'layers' ? 'none' : 'layers')}
          title="Map Layers & Themes"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            activeTool === 'layers'
              ? 'bg-purple-600 text-white shadow-md shadow-purple-500/25'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Layers</span>
        </button>
      </div>
    </header>
  );
};
