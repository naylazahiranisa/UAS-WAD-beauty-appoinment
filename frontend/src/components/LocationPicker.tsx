'use client';

import { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

const DEFAULT_CENTER: L.LatLngTuple = [-6.2088, 106.8456];

const markerIcon = L.divIcon({
  className: '',
  html: '<div style="width:28px;height:28px;background:#6D28D9;border:3px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,.3)"></div>',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

function ClickHandler({ onClick }: { onClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) { onClick(e.latlng.lat, e.latlng.lng); },
  });
  return null;
}

function CenterUpdater({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  const prev = useRef({ lat, lng });
  useEffect(() => {
    if (prev.current.lat !== lat || prev.current.lng !== lng) {
      map.flyTo([lat, lng], map.getZoom(), { duration: 1 });
      prev.current = { lat, lng };
    }
  }, [lat, lng, map]);
  return null;
}

export default function LocationPicker({
  lat, lng,
  onChange,
}: {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
}) {
  const [search, setSearch] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});

  const center = (lat || lng) ? [lat, lng] as L.LatLngTuple : DEFAULT_CENTER;
  const hasCoords = !!(lat || lng);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) { setResults([]); return; }
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&countrycodes=id&limit=5`,
        { headers: { 'Accept-Language': 'id' } },
      );
      const data = await res.json();
      setResults(data);
      setShowResults(true);
    } catch { setResults([]); }
    setSearching(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => { if (search) doSearch(search); }, 400);
    return () => clearTimeout(timer);
  }, [search, doSearch]);

  const updateDropdownPosition = useCallback(() => {
    if (inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      setDropdownStyle({
        position: 'fixed',
        top: `${rect.bottom + 4}px`,
        left: `${rect.left}px`,
        width: `${rect.width}px`,
        zIndex: 99999,
      });
    }
  }, []);

  const selectResult = useCallback((r: any) => {
    onChange(parseFloat(r.lat), parseFloat(r.lon));
    setSearch(r.display_name.split(',')[0]);
    setShowResults(false);
    inputRef.current?.blur();
  }, [onChange]);

  useEffect(() => {
    if (showResults) updateDropdownPosition();
  }, [showResults, results, updateDropdownPosition]);

  useEffect(() => {
    if (!showResults) return;
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showResults]);

  return (
    <div className="space-y-2">
      <div ref={searchRef} className="relative">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              ref={inputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={() => { if (results.length) setShowResults(true); }}
              placeholder="Search location..."
              className="w-full border border-border-light rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium"
            />
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          {typeof navigator !== 'undefined' && navigator.geolocation && (
            <button
              type="button"
              onClick={() => navigator.geolocation.getCurrentPosition(
                (pos) => onChange(pos.coords.latitude, pos.coords.longitude),
                () => {},
              )}
              className="border border-border-light rounded-lg px-3 py-2 text-sm text-text-muted hover:bg-bg-lavender transition-colors"
              title="Use my location"
            >📍</button>
          )}
        </div>
        {showResults && results.length > 0 && (
          <div style={dropdownStyle} className="bg-white border border-border-light rounded-lg shadow-lg max-h-[180px] overflow-y-auto">
            {results.map((r, i) => (
              <button
                key={i}
                type="button"
                onClick={() => selectResult(r)}
                className="w-full text-left px-3 py-2 text-sm text-text-dark hover:bg-bg-lavender border-b border-border-light last:border-0"
              >{r.display_name}</button>
            ))}
          </div>
        )}
      </div>
      <div className="h-[250px] rounded-xl overflow-hidden border border-border-light">
        <MapContainer
          center={center}
          zoom={hasCoords ? 15 : 11}
          minZoom={5}
          className="h-full w-full z-0"
          zoomControl={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onClick={onChange} />
          <CenterUpdater lat={lat || DEFAULT_CENTER[0]} lng={lng || DEFAULT_CENTER[1]} />
          {hasCoords && <Marker position={[lat, lng]} icon={markerIcon} />}
        </MapContainer>
      </div>
      <div className="flex gap-3">
        <input
          type="text"
          inputMode="decimal"
          placeholder="Latitude"
          value={lat ?? ''}
          onChange={(e) => {
            const v = parseFloat(e.target.value);
            if (!isNaN(v)) onChange(v, lng);
          }}
          className="flex-1 border border-border-light rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium"
        />
        <input
          type="text"
          inputMode="decimal"
          placeholder="Longitude"
          value={lng ?? ''}
          onChange={(e) => {
            const v = parseFloat(e.target.value);
            if (!isNaN(v)) onChange(lat, v);
          }}
          className="flex-1 border border-border-light rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium"
        />
      </div>
    </div>
  );
}
