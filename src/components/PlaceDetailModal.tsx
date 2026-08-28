import React, { useState } from 'react';
import { X, MapPin, Navigation, Bookmark, Copy, Check, ExternalLink, Share2, Compass } from 'lucide-react';
import { Coordinates, MapMarker } from '../types';
import { formatCoordinates } from '../utils/geo';

interface PlaceDetailModalProps {
  marker: MapMarker | null;
  coords: Coordinates | null;
  locationName?: string;
  onClose: () => void;
  onSaveAsPin: (coords: Coordinates, name?: string) => void;
  onGetDirections: (dest: Coordinates, name?: string) => void;
}

export const PlaceDetailModal: React.FC<PlaceDetailModalProps> = ({
  marker,
  coords,
  locationName,
  onClose,
  onSaveAsPin,
  onGetDirections,
}) => {
  const [copied, setCopied] = useState(false);

  const targetCoords = marker ? marker.position : coords;
  if (!targetCoords) return null;

  const title = marker ? marker.title : locationName || 'Selected Location';
  const description = marker ? marker.description : undefined;

  const handleCopyCoords = () => {
    navigator.clipboard.writeText(`${targetCoords.lat}, ${targetCoords.lng}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${targetCoords.lat},${targetCoords.lng}`;
  const osmUrl = `https://www.openstreetmap.org/?mlat=${targetCoords.lat}&mlon=${targetCoords.lng}#map=16/${targetCoords.lat}/${targetCoords.lng}`;

  return (
    <div className="absolute bottom-6 right-3 z-[1000] w-84 md:w-96 bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden text-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-200 pointer-events-auto">
      {/* Header */}
      <div className="flex items-start justify-between p-4 border-b border-slate-800 bg-slate-950/40">
        <div className="flex items-start gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 text-white shadow-md"
            style={{
              backgroundColor: marker?.color || (marker?.category === 'favorite' ? '#ec4899' : '#3b82f6'),
            }}
          >
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-slate-100 line-clamp-1">{title}</h3>
            <p className="text-[11px] text-slate-400 font-mono mt-0.5">{formatCoordinates(targetCoords)}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {description && (
          <p className="text-xs text-slate-300 bg-slate-950/50 p-2.5 rounded-xl border border-slate-800 leading-relaxed">
            {description}
          </p>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onGetDirections(targetCoords, title)}
            className="bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold py-2 px-3 rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-sky-500/20"
          >
            <Compass className="w-3.5 h-3.5" /> Directions
          </button>

          {!marker && (
            <button
              onClick={() => onSaveAsPin(targetCoords, title)}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium py-2 px-3 rounded-xl transition-colors flex items-center justify-center gap-1.5 border border-slate-700"
            >
              <Bookmark className="w-3.5 h-3.5 text-indigo-400" /> Save Pin
            </button>
          )}

          <button
            onClick={handleCopyCoords}
            className={`text-xs font-medium py-2 px-3 rounded-xl transition-colors flex items-center justify-center gap-1.5 border border-slate-700 ${
              copied ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy Coords'}
          </button>

          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noreferrer"
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium py-2 px-3 rounded-xl transition-colors flex items-center justify-center gap-1.5 border border-slate-700"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Google Maps
          </a>
        </div>
      </div>
    </div>
  );
};
