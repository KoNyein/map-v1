import React, { useState } from 'react';
import {
  X,
  Plane,
  Compass,
  Gauge,
  ArrowUpRight,
  ExternalLink,
  ShieldCheck,
  MapPin,
  Radio,
  Bell,
  BellRing,
  Check,
  Clock,
  TrendingUp,
  Sliders,
} from 'lucide-react';
import { FlightData, FlightAlertRule, TrajectoryPoint } from '../types';
import { formatCoordinates, calculatePredictedTrajectory } from '../utils/geo';

interface FlightDetailModalProps {
  flight: FlightData | null;
  onClose: () => void;
  onTrackFlight?: (flight: FlightData) => void;
  alertRule?: FlightAlertRule;
  onSaveAlertRule?: (rule: FlightAlertRule) => void;
  onRemoveAlertRule?: (flightId: string) => void;
}

export const FlightDetailModal: React.FC<FlightDetailModalProps> = ({
  flight,
  onClose,
  alertRule,
  onSaveAlertRule,
  onRemoveAlertRule,
}) => {
  if (!flight) return null;

  const [showAlertSettings, setShowAlertSettings] = useState<boolean>(false);
  const [alertOnAltitude, setAlertOnAltitude] = useState<boolean>(
    alertRule ? alertRule.alertOnAltitudeChange : true
  );
  const [alertOnStatus, setAlertOnStatus] = useState<boolean>(
    alertRule ? alertRule.alertOnStatusChange : true
  );
  const [altitudeThreshold, setAltitudeThreshold] = useState<number>(
    alertRule ? alertRule.altitudeThresholdFeet : 500
  );

  const fr24Url = `https://www.flightradar24.com/${flight.callsign}/${flight.id}`;

  // Calculate predicted trajectory
  const trajectoryPoints = calculatePredictedTrajectory(
    { lat: flight.lat, lng: flight.lng },
    flight.speed,
    flight.heading,
    60,
    15
  );

  const handleToggleAlert = () => {
    if (alertRule) {
      if (onRemoveAlertRule) onRemoveAlertRule(flight.id);
    } else {
      if (onSaveAlertRule) {
        onSaveAlertRule({
          flightId: flight.id,
          callsign: flight.callsign,
          aircraftType: flight.aircraftType,
          lastKnownAltitude: flight.altitude,
          lastKnownStatus: flight.status,
          alertOnAltitudeChange: alertOnAltitude,
          alertOnStatusChange: alertOnStatus,
          altitudeThresholdFeet: altitudeThreshold,
          createdAt: Date.now(),
        });
      }
    }
  };

  const handleSaveUpdatedAlert = () => {
    if (onSaveAlertRule) {
      onSaveAlertRule({
        flightId: flight.id,
        callsign: flight.callsign,
        aircraftType: flight.aircraftType,
        lastKnownAltitude: flight.altitude,
        lastKnownStatus: flight.status,
        alertOnAltitudeChange: alertOnAltitude,
        alertOnStatusChange: alertOnStatus,
        altitudeThresholdFeet: altitudeThreshold,
        createdAt: Date.now(),
      });
      setShowAlertSettings(false);
    }
  };

  return (
    <div className="absolute bottom-6 left-3 md:left-auto md:right-3 z-[1000] w-88 md:w-96 bg-slate-900/95 backdrop-blur-xl border border-sky-500/40 rounded-2xl shadow-2xl overflow-hidden text-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-200 pointer-events-auto">
      {/* Flight Banner Header */}
      <div className="bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-700 p-4 relative overflow-hidden">
        <div className="absolute -right-4 -bottom-4 opacity-15 pointer-events-none">
          <Plane className="w-32 h-32 transform -rotate-12" />
        </div>

        <div className="flex items-start justify-between relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center text-white border border-white/20 shadow-inner">
              <Plane className="w-5 h-5" style={{ transform: `rotate(${flight.heading - 45}deg)` }} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-white tracking-wide">{flight.callsign}</h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/30 text-emerald-200 text-[10px] font-semibold border border-emerald-400/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  LIVE
                </span>
                {alertRule && (
                  <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-bold flex items-center gap-1">
                    <BellRing className="w-3 h-3" /> Monitored
                  </span>
                )}
              </div>
              <p className="text-xs text-sky-100 font-medium">{flight.airline}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowAlertSettings(!showAlertSettings)}
              title="Configure Altitude/Status Alerts"
              className={`p-1.5 rounded-xl transition-all ${
                alertRule
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'bg-black/20 hover:bg-black/40 text-white/80 hover:text-white'
              }`}
            >
              <Bell className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-black/20 hover:bg-black/40 text-white/80 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Route Bar (Origin -> Destination) */}
        <div className="mt-3.5 pt-3 border-t border-white/15 flex items-center justify-between text-xs text-white">
          <div className="flex flex-col">
            <span className="text-[10px] text-sky-200 font-medium uppercase">Origin</span>
            <span className="font-bold text-sm tracking-wide">{flight.origin}</span>
          </div>
          <div className="flex flex-col items-center px-3">
            <Plane className="w-4 h-4 text-amber-300" style={{ transform: `rotate(${flight.heading - 45}deg)` }} />
            <div className="w-16 h-[1px] bg-sky-200/50 mt-1" />
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-sky-200 font-medium uppercase">Destination</span>
            <span className="font-bold text-sm tracking-wide">{flight.destination}</span>
          </div>
        </div>
      </div>

      {/* Alert Configuration Panel Drawer */}
      {showAlertSettings && (
        <div className="bg-slate-950 p-3.5 border-b border-amber-500/40 text-xs space-y-3 animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between">
            <span className="font-bold text-amber-400 flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5" /> Flight Alert Notification Rules
            </span>
            <span className="text-[10px] text-slate-400 font-mono">{flight.callsign}</span>
          </div>

          <div className="space-y-2">
            <label className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
              <span className="text-slate-200 font-medium">Alert on Altitude Changes</span>
              <input
                type="checkbox"
                checked={alertOnAltitude}
                onChange={(e) => setAlertOnAltitude(e.target.checked)}
                className="w-4 h-4 accent-amber-500 rounded"
              />
            </label>

            {alertOnAltitude && (
              <div className="pl-2 flex items-center justify-between text-[11px] text-slate-400">
                <span>Threshold:</span>
                <select
                  value={altitudeThreshold}
                  onChange={(e) => setAltitudeThreshold(Number(e.target.value))}
                  className="bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-1 text-[11px]"
                >
                  <option value={100}>Change &ge; 100 ft</option>
                  <option value={500}>Change &ge; 500 ft</option>
                  <option value={1000}>Change &ge; 1,000 ft</option>
                  <option value={2000}>Change &ge; 2,000 ft</option>
                </select>
              </div>
            )}

            <label className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
              <span className="text-slate-200 font-medium">Alert on Status Changes</span>
              <input
                type="checkbox"
                checked={alertOnStatus}
                onChange={(e) => setAlertOnStatus(e.target.checked)}
                className="w-4 h-4 accent-amber-500 rounded"
              />
            </label>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              onClick={handleSaveUpdatedAlert}
              className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-1.5 px-3 rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              {alertRule ? 'Update Alert' : 'Enable Alert'}
            </button>
            {alertRule && (
              <button
                onClick={() => {
                  if (onRemoveAlertRule) onRemoveAlertRule(flight.id);
                  setShowAlertSettings(false);
                }}
                className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-medium py-1.5 px-3 rounded-lg text-xs border border-rose-500/30 transition-colors"
              >
                Disable
              </button>
            )}
          </div>
        </div>
      )}

      {/* Flight Telemetry Body */}
      <div className="p-4 space-y-3.5 max-h-[70vh] overflow-y-auto">
        {/* Key Metrics Grid */}
        <div className="grid grid-cols-3 gap-2">
          {/* Altitude */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5 flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3 text-sky-400" /> Altitude
            </span>
            <span className="font-bold text-sm text-slate-100 mt-1">
              {flight.altitude > 0 ? `${flight.altitude.toLocaleString()} ft` : 'Ground'}
            </span>
            <span className="text-[10px] text-slate-500 font-mono">
              {Math.round(flight.altitude * 0.3048).toLocaleString()} m
            </span>
          </div>

          {/* Speed */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5 flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1">
              <Gauge className="w-3 h-3 text-amber-400" /> Speed
            </span>
            <span className="font-bold text-sm text-slate-100 mt-1">
              {flight.speed > 0 ? `${flight.speed} kts` : '0 kts'}
            </span>
            <span className="text-[10px] text-slate-500 font-mono">
              {Math.round(flight.speed * 1.852)} km/h
            </span>
          </div>

          {/* Track / Heading */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5 flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1">
              <Compass className="w-3 h-3 text-emerald-400" /> Heading
            </span>
            <span className="font-bold text-sm text-slate-100 mt-1">{flight.heading}°</span>
            <span className="text-[10px] text-slate-500 font-mono">
              {flight.heading < 45 || flight.heading >= 315
                ? 'North'
                : flight.heading < 135
                ? 'East'
                : flight.heading < 225
                ? 'South'
                : 'West'}
            </span>
          </div>
        </div>

        {/* Predicted Trajectory Forward Telemetry */}
        <div className="bg-slate-950/60 border border-cyan-500/30 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" /> Predicted Trajectory
            </span>
            <span className="text-[10px] text-cyan-300 font-mono bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/60">
              {flight.speed} kts &bull; {flight.heading}°
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 pt-1 text-center">
            {trajectoryPoints.slice(1, 4).map((pt) => (
              <div
                key={pt.minutesAhead}
                className="bg-slate-900/90 rounded-lg p-1.5 border border-cyan-950/80"
              >
                <div className="text-[10px] font-semibold text-slate-400 flex items-center justify-center gap-0.5">
                  <Clock className="w-2.5 h-2.5 text-cyan-400" /> +{pt.minutesAhead}m
                </div>
                <div className="text-xs font-bold text-cyan-300 font-mono mt-0.5">
                  {Math.round(pt.distanceKm)} km
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Flight Details Row */}
        <div className="bg-slate-950/50 border border-slate-800/80 rounded-xl p-3 space-y-2 text-xs">
          <div className="flex items-center justify-between text-slate-300">
            <span className="text-slate-400">Aircraft Model:</span>
            <span className="font-semibold text-slate-100">{flight.aircraftType}</span>
          </div>
          <div className="flex items-center justify-between text-slate-300">
            <span className="text-slate-400">Flight Status:</span>
            <span className="font-medium text-sky-400">{flight.status}</span>
          </div>
          <div className="flex items-center justify-between text-slate-300">
            <span className="text-slate-400">Coordinates:</span>
            <span className="font-mono text-[11px] text-slate-200">
              {formatCoordinates({ lat: flight.lat, lng: flight.lng })}
            </span>
          </div>
        </div>

        {/* Alert Action Toggle Button */}
        <button
          onClick={handleToggleAlert}
          className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all ${
            alertRule
              ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/40'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
          }`}
        >
          <Bell className={`w-4 h-4 ${alertRule ? 'text-amber-400 fill-amber-400/20' : ''}`} />
          <span>
            {alertRule
              ? `Alert Active (Altitude & Status Monitored)`
              : `Set Altitude / Status Alert`}
          </span>
        </button>

        {/* External Flightradar24 Button */}
        <a
          href={fr24Url}
          target="_blank"
          rel="noreferrer"
          className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all group"
        >
          <Radio className="w-4 h-4 text-slate-950 group-hover:scale-110 transition-transform" />
          <span>View on Flightradar24 Official</span>
          <ExternalLink className="w-3.5 h-3.5 text-slate-950/80 ml-auto" />
        </a>
      </div>
    </div>
  );
};
