import React from 'react';
import { Coordinates, MapTheme } from '../types';
import { formatCoordinates } from '../utils/geo';
import { MapPin, Navigation, Eye } from 'lucide-react';

interface BottomBarProps {
  center: Coordinates;
  zoom: number;
  activeTool: string;
  theme: MapTheme;
}

export const BottomBar: React.FC<BottomBarProps> = ({ center, zoom, activeTool, theme }) => {
  return (
    <div className="absolute bottom-3 left-3 z-[900] flex items-center gap-2 pointer-events-none">
      <div className="bg-slate-900/85 backdrop-blur-md border border-slate-800 rounded-lg px-2.5 py-1 text-[11px] font-mono text-slate-300 shadow-lg flex items-center gap-2">
        <span className="flex items-center gap-1 text-slate-400">
          <MapPin className="w-3 h-3 text-sky-400" /> Center:
        </span>
        <span className="text-white">{formatCoordinates(center)}</span>
        <span className="text-slate-600">|</span>
        <span className="text-slate-400">Zoom: {zoom}</span>
      </div>

      {activeTool !== 'none' && (
        <div className="hidden sm:flex items-center gap-1.5 bg-sky-500/20 border border-sky-500/30 rounded-lg px-2.5 py-1 text-[11px] font-medium text-sky-300 shadow-lg">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-ping" />
          <span>Mode: {activeTool.replace('-', ' ')} active</span>
        </div>
      )}
    </div>
  );
};
