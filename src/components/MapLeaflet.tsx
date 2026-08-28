import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Coordinates, MapMarker, MapTheme, RouteInfo, FlightData } from '../types';
import { formatCoordinates, calculatePredictedTrajectory } from '../utils/geo';

interface MapLeafletProps {
  center: Coordinates;
  zoom: number;
  markers: MapMarker[];
  selectedLocation: Coordinates | null;
  selectedLocationName?: string;
  theme: MapTheme;
  activeTool: 'none' | 'measure' | 'add-marker' | 'route' | 'saved' | 'layers';
  measurePoints: Coordinates[];
  onMapClick: (coords: Coordinates) => void;
  onMarkerClick: (marker: MapMarker) => void;
  routeInfo: RouteInfo | null;
  showTraffic?: boolean;
  flights?: FlightData[];
  showFlights?: boolean;
  selectedFlight?: FlightData | null;
  onFlightClick?: (flight: FlightData) => void;
}

const TILE_SERVERS: Record<MapTheme, { url: string; attribution: string; subdomains?: string[]; maxZoom: number }> = {
  standard: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  },
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap',
    subdomains: ['a', 'b', 'c', 'd'],
    maxZoom: 20,
  },
  voyager: {
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap',
    subdomains: ['a', 'b', 'c', 'd'],
    maxZoom: 20,
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
    maxZoom: 18,
  },
  terrain: {
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: 'Map data: &copy; OpenStreetMap, SRTM | Map style: &copy; OpenTopoMap',
    maxZoom: 17,
  },
};

export const MapLeaflet: React.FC<MapLeafletProps> = ({
  center,
  zoom,
  markers,
  selectedLocation,
  selectedLocationName,
  theme,
  activeTool,
  measurePoints,
  onMapClick,
  onMarkerClick,
  routeInfo,
  flights = [],
  showFlights = true,
  selectedFlight = null,
  onFlightClick,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const measurementLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const flightsLayerRef = useRef<L.LayerGroup | null>(null);
  const selectedLocationMarkerRef = useRef<L.Marker | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [center.lat, center.lng],
      zoom: zoom,
      zoomControl: false,
    });

    // Custom positioned zoom controls
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const tileConfig = TILE_SERVERS[theme] || TILE_SERVERS.dark;
    const tileLayer = L.tileLayer(tileConfig.url, {
      attribution: tileConfig.attribution,
      subdomains: tileConfig.subdomains || ['a', 'b', 'c'],
      maxZoom: tileConfig.maxZoom,
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);
    const measurementLayer = L.layerGroup().addTo(map);
    const routeLayer = L.layerGroup().addTo(map);
    const flightsLayer = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    tileLayerRef.current = tileLayer;
    markersLayerRef.current = markersLayer;
    measurementLayerRef.current = measurementLayer;
    routeLayerRef.current = routeLayer;
    flightsLayerRef.current = flightsLayer;

    map.on('click', (e: L.LeafletMouseEvent) => {
      onMapClick({ lat: e.latlng.lat, lng: e.latlng.lng });
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update theme/tiles
  useEffect(() => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    const tileConfig = TILE_SERVERS[theme] || TILE_SERVERS.dark;
    tileLayerRef.current.setUrl(tileConfig.url);
  }, [theme]);

  // Update map center/zoom
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.flyTo([center.lat, center.lng], zoom, {
      duration: 1.2,
      easeLinearity: 0.25,
    });
  }, [center.lat, center.lng, zoom]);

  // Render Markers
  useEffect(() => {
    if (!markersLayerRef.current) return;
    markersLayerRef.current.clearLayers();

    markers.forEach((marker) => {
      const color = marker.color || (marker.category === 'favorite' ? '#ec4899' : '#3b82f6');
      
      const customIcon = L.divIcon({
        className: 'custom-marker-icon',
        html: `
          <div style="
            background: ${color};
            width: 28px;
            height: 28px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            border: 2px solid #ffffff;
            box-shadow: 0 4px 6px -1px rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: transform 0.15s ease;
          ">
            <div style="
              width: 8px;
              height: 8px;
              background: #ffffff;
              border-radius: 50%;
            "></div>
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 28],
        popupAnchor: [0, -28],
      });

      const leafletMarker = L.marker([marker.position.lat, marker.position.lng], {
        icon: customIcon,
      });

      leafletMarker.on('click', () => {
        onMarkerClick(marker);
      });

      leafletMarker.bindPopup(`
        <div style="font-family: system-ui, sans-serif; padding: 4px;">
          <div style="font-weight: 700; font-size: 14px; color: #f8fafc;">${marker.title}</div>
          ${marker.description ? `<div style="font-size: 12px; color: #94a3b8; margin-top: 4px;">${marker.description}</div>` : ''}
          <div style="font-size: 11px; color: #38bdf8; margin-top: 6px; font-family: monospace;">
            ${formatCoordinates(marker.position)}
          </div>
        </div>
      `);

      markersLayerRef.current?.addLayer(leafletMarker);
    });
  }, [markers, onMarkerClick]);

  // Render Selected Temporary Location
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    if (selectedLocationMarkerRef.current) {
      selectedLocationMarkerRef.current.remove();
      selectedLocationMarkerRef.current = null;
    }

    if (selectedLocation) {
      const searchPinIcon = L.divIcon({
        className: 'search-marker-icon',
        html: `
          <div style="
            background: #ef4444;
            width: 32px;
            height: 32px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            border: 2.5px solid #ffffff;
            box-shadow: 0 6px 12px rgba(239, 68, 68, 0.6);
            display: flex;
            align-items: center;
            justify-content: center;
            animation: bounce 1s infinite alternate;
          ">
            <div style="
              width: 10px;
              height: 10px;
              background: #ffffff;
              border-radius: 50%;
            "></div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
      });

      const marker = L.marker([selectedLocation.lat, selectedLocation.lng], {
        icon: searchPinIcon,
        zIndexOffset: 1000,
      }).addTo(mapInstanceRef.current);

      if (selectedLocationName) {
        marker.bindPopup(`
          <div style="font-family: system-ui, sans-serif; padding: 4px;">
            <div style="font-weight: 700; font-size: 13px; color: #f8fafc;">${selectedLocationName}</div>
            <div style="font-size: 11px; color: #cbd5e1; margin-top: 4px;">
              ${formatCoordinates(selectedLocation)}
            </div>
          </div>
        `).openPopup();
      }

      selectedLocationMarkerRef.current = marker;
    }
  }, [selectedLocation, selectedLocationName]);

  // Render Measurement Polylines & Markers
  useEffect(() => {
    if (!measurementLayerRef.current) return;
    measurementLayerRef.current.clearLayers();

    if (measurePoints.length > 0) {
      const latLngs = measurePoints.map((p) => [p.lat, p.lng] as [number, number]);

      // Draw polyline
      const polyline = L.polyline(latLngs, {
        color: '#10b981',
        weight: 4,
        dashArray: '6, 8',
        opacity: 0.9,
      });
      measurementLayerRef.current.addLayer(polyline);

      // Draw dots on each measurement point
      measurePoints.forEach((point, index) => {
        const dotIcon = L.divIcon({
          className: 'measure-dot',
          html: `
            <div style="
              background: #10b981;
              color: white;
              font-size: 10px;
              font-weight: bold;
              width: 20px;
              height: 20px;
              border-radius: 50%;
              border: 2px solid white;
              display: flex;
              align-items: center;
              justify-content: center;
              box-shadow: 0 2px 5px rgba(0,0,0,0.5);
            ">
              ${index + 1}
            </div>
          `,
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        });

        const dotMarker = L.marker([point.lat, point.lng], { icon: dotIcon });
        measurementLayerRef.current?.addLayer(dotMarker);
      });
    }
  }, [measurePoints]);

  // Render Route Polyline
  useEffect(() => {
    if (!routeLayerRef.current) return;
    routeLayerRef.current.clearLayers();

    if (routeInfo && routeInfo.waypoints.length > 1) {
      const latLngs = routeInfo.waypoints.map((p) => [p.lat, p.lng] as [number, number]);

      // Route path glow
      const routeGlow = L.polyline(latLngs, {
        color: '#0284c7',
        weight: 8,
        opacity: 0.4,
      });
      routeLayerRef.current.addLayer(routeGlow);

      // Route path line
      const routeLine = L.polyline(latLngs, {
        color: '#38bdf8',
        weight: 4,
        opacity: 1,
      });
      routeLayerRef.current.addLayer(routeLine);

      // Start & End markers
      const startPoint = routeInfo.waypoints[0];
      const endPoint = routeInfo.waypoints[routeInfo.waypoints.length - 1];

      const startIcon = L.divIcon({
        className: 'route-start-icon',
        html: `<div style="background:#22c55e; width:16px; height:16px; border-radius:50%; border:3px solid white; box-shadow:0 2px 4px rgba(0,0,0,0.4)"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      const endIcon = L.divIcon({
        className: 'route-end-icon',
        html: `<div style="background:#ef4444; width:16px; height:16px; border-radius:50%; border:3px solid white; box-shadow:0 2px 4px rgba(0,0,0,0.4)"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      routeLayerRef.current.addLayer(L.marker([startPoint.lat, startPoint.lng], { icon: startIcon }));
      routeLayerRef.current.addLayer(L.marker([endPoint.lat, endPoint.lng], { icon: endIcon }));

      // Fit bounds to route
      if (mapInstanceRef.current && latLngs.length > 0) {
        mapInstanceRef.current.fitBounds(L.latLngBounds(latLngs), { padding: [60, 60] });
      }
    }
  }, [routeInfo]);

  // Render Flightradar24 / OpenSky Live Flights Layer
  useEffect(() => {
    if (!flightsLayerRef.current) return;
    flightsLayerRef.current.clearLayers();

    if (!showFlights || flights.length === 0) return;

    flights.forEach((flight) => {
      const isSelected = selectedFlight?.id === flight.id || selectedFlight?.callsign === flight.callsign;
      const size = isSelected ? 38 : 28;
      const planeColor = isSelected ? '#fbbf24' : '#38bdf8';
      const heading = flight.heading || 0;

      // Rotated Flight Plane Icon
      const planeIcon = L.divIcon({
        className: `flight-marker-${flight.id}`,
        html: `
          <div style="
            position: relative;
            width: ${size}px;
            height: ${size}px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
          ">
            ${
              isSelected
                ? `<div style="
                    position: absolute;
                    inset: -4px;
                    border-radius: 50%;
                    border: 2px solid #fbbf24;
                    background: rgba(251, 191, 36, 0.2);
                    animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
                  "></div>`
                : ''
            }
            <div style="
              width: 100%;
              height: 100%;
              transform: rotate(${heading}deg);
              transition: transform 0.3s ease;
              display: flex;
              align-items: center;
              justify-content: center;
              filter: drop-shadow(0 2px 5px rgba(0,0,0,0.8));
            ">
              <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${planeColor}" stroke="#0f172a" stroke-width="1.2">
                <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
              </svg>
            </div>
            <div style="
              position: absolute;
              bottom: -14px;
              left: 50%;
              transform: translateX(-50%);
              background: rgba(15, 23, 42, 0.9);
              border: 1px solid ${isSelected ? '#fbbf24' : '#0284c7'};
              color: ${isSelected ? '#fbbf24' : '#f8fafc'};
              font-size: 9px;
              font-weight: 700;
              padding: 1px 4px;
              border-radius: 4px;
              white-space: nowrap;
              pointer-events: none;
              box-shadow: 0 2px 4px rgba(0,0,0,0.5);
              letter-spacing: 0.5px;
            ">
              ${flight.callsign}
            </div>
          </div>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const flightMarker = L.marker([flight.lat, flight.lng], {
        icon: planeIcon,
        zIndexOffset: isSelected ? 2000 : 500,
      });

      flightMarker.on('click', () => {
        if (onFlightClick) onFlightClick(flight);
      });

      flightMarker.bindTooltip(
        `
        <div style="font-family: system-ui, sans-serif; font-size: 11px; padding: 2px;">
          <div style="font-weight: 800; color: #38bdf8;">${flight.callsign} &bull; ${flight.airline}</div>
          <div style="color: #cbd5e1; margin-top: 2px;">${flight.origin} &rarr; ${flight.destination}</div>
          <div style="color: #94a3b8; font-size: 10px; margin-top: 2px;">
            Alt: <b style="color: #fff;">${flight.altitude.toLocaleString()} ft</b> | Spd: <b style="color: #fff;">${flight.speed} kts</b> | Hdg: <b style="color: #fff;">${flight.heading}°</b>
          </div>
        </div>
      `,
        { direction: 'top', offset: [0, -size / 2], opacity: 0.95 }
      );

      flightsLayerRef.current?.addLayer(flightMarker);

      // Render Trail for selected flight
      if (isSelected && flight.trail && flight.trail.length > 1) {
        const trailPoints = flight.trail.map((p) => [p.lat, p.lng] as [number, number]);
        const trailLine = L.polyline(trailPoints, {
          color: '#fbbf24',
          weight: 3,
          dashArray: '4, 6',
          opacity: 0.85,
        });
        flightsLayerRef.current?.addLayer(trailLine);
      }

      // Render Predicted Trajectory Polyline for selected aircraft
      if (isSelected && flight.speed > 0) {
        const projectedTrajectory = calculatePredictedTrajectory(
          { lat: flight.lat, lng: flight.lng },
          flight.speed,
          flight.heading,
          60,
          10
        );

        if (projectedTrajectory.length > 1) {
          const trajectoryLatLngs = projectedTrajectory.map(
            (pt) => [pt.position.lat, pt.position.lng] as [number, number]
          );

          // Luminous Outer Glow for Predicted Path
          const trajectoryGlow = L.polyline(trajectoryLatLngs, {
            color: '#06b6d4',
            weight: 6,
            opacity: 0.35,
            lineCap: 'round',
          });
          flightsLayerRef.current?.addLayer(trajectoryGlow);

          // Core Dashed Trajectory Line
          const trajectoryLine = L.polyline(trajectoryLatLngs, {
            color: '#22d3ee',
            weight: 2.5,
            dashArray: '6, 8',
            opacity: 0.95,
          });
          flightsLayerRef.current?.addLayer(trajectoryLine);

          // Trajectory Waypoint Milestone Markers (+15m, +30m, +45m, +60m)
          projectedTrajectory.forEach((pt, index) => {
            if (index === 0) return; // Skip starting position

            const milestoneIcon = L.divIcon({
              className: `trajectory-milestone-${index}`,
              html: `
                <div style="
                  display: flex;
                  align-items: center;
                  gap: 3px;
                  background: rgba(8, 51, 68, 0.9);
                  border: 1.5px solid #22d3ee;
                  border-radius: 6px;
                  padding: 1px 4px;
                  box-shadow: 0 2px 6px rgba(0,0,0,0.6);
                  transform: translate(-50%, -50%);
                  pointer-events: auto;
                  white-space: nowrap;
                ">
                  <div style="width: 5px; height: 5px; border-radius: 50%; background: #22d3ee;"></div>
                  <span style="font-size: 9px; font-family: monospace; font-weight: 700; color: #a5f3fc;">+${pt.minutesAhead}m</span>
                </div>
              `,
              iconSize: [40, 16],
              iconAnchor: [20, 8],
            });

            const milestoneMarker = L.marker([pt.position.lat, pt.position.lng], {
              icon: milestoneIcon,
              zIndexOffset: 1500,
            });

            milestoneMarker.bindTooltip(
              `
              <div style="font-family: system-ui, sans-serif; font-size: 11px; padding: 2px;">
                <div style="font-weight: 700; color: #22d3ee;">Predicted Position (+${pt.minutesAhead} mins)</div>
                <div style="color: #cbd5e1; margin-top: 2px;">Distance: <b>${Math.round(pt.distanceKm)} km</b> ahead</div>
                <div style="color: #94a3b8; font-size: 10px; margin-top: 2px;">Est. Speed: ${flight.speed} kts &bull; Heading: ${flight.heading}°</div>
              </div>
            `,
              { direction: 'top', offset: [0, -10], opacity: 0.95 }
            );

            flightsLayerRef.current?.addLayer(milestoneMarker);
          });
        }
      }
    });
  }, [flights, showFlights, selectedFlight, onFlightClick]);

  return (
    <div className="relative w-full h-full">
      <div
        ref={mapContainerRef}
        className={`w-full h-full z-0 ${
          activeTool === 'measure' || activeTool === 'add-marker' ? 'cursor-crosshair' : 'cursor-grab'
        }`}
      />
    </div>
  );
};
