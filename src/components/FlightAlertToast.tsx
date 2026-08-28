import React from 'react';
import { Bell, ArrowUpRight, ArrowDownRight, Activity, X, Plane, ExternalLink } from 'lucide-react';
import { FlightAlertEvent } from '../types';

interface FlightAlertToastProps {
  alerts: FlightAlertEvent[];
  onDismiss: (id: string) => void;
  onViewFlight: (flightId: string, callsign: string) => void;
}

export const FlightAlertToast: React.FC<FlightAlertToastProps> = ({
  alerts,
  onDismiss,
  onViewFlight,
}) => {
  if (alerts.length === 0) return null;

  return (
    <div className="fixed top-18 right-4 z-[9999] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {alerts.slice(0, 4).map((alert) => {
        const isAltitude = alert.type === 'altitude' || alert.type === 'both';
        const isStatus = alert.type === 'status' || alert.type === 'both';

        return (
          <div
            key={alert.id}
            className="pointer-events-auto bg-slate-900/95 backdrop-blur-xl border-2 border-amber-500/80 rounded-2xl p-3.5 shadow-2xl text-slate-100 animate-in slide-in-from-top-3 fade-in duration-300 ring-4 ring-amber-500/20"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-400 flex items-center justify-center shrink-0">
                  <Bell className="w-4 h-4 animate-bounce" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-sm text-white">{alert.callsign}</span>
                    <span className="px-1.5 py-0.2 bg-amber-500 text-slate-950 font-extrabold text-[9px] rounded uppercase">
                      Alert
                    </span>
                  </div>
                  <p className="text-[10px] text-amber-300 font-medium">{alert.title}</p>
                </div>
              </div>

              <button
                onClick={() => onDismiss(alert.id)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-2.5 pt-2 border-t border-slate-800 text-xs space-y-1">
              <p className="text-slate-300 font-medium text-[11px] leading-relaxed">{alert.message}</p>
              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                <span>{new Date(alert.timestamp).toLocaleTimeString()}</span>
                <button
                  onClick={() => onViewFlight(alert.flightId, alert.callsign)}
                  className="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 transition-colors"
                >
                  <Plane className="w-3 h-3" /> Focus Flight
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
