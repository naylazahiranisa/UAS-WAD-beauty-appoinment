'use client';

import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import Link from 'next/link';

const INDONESIA_BOUNDS: L.LatLngBoundsExpression = [[-11.0, 95.0], [6.0, 141.0]];
const DEFAULT_CENTER: L.LatLngTuple = [-6.2088, 106.8456];

interface Branch {
  id: number;
  name: string;
  address: string;
  lat: number | string;
  lng: number | string;
  rating?: number | null;
  openTime?: string;
  closeTime?: string;
  distance?: number | null;
  isActive?: boolean;
}

function hasValidCoordinates(branch: Branch) {
  return Number.isFinite(Number(branch.lat)) && Number.isFinite(Number(branch.lng));
}

function isOpenNow(openTime?: string, closeTime?: string): boolean {
  if (!openTime || !closeTime) return true;
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const [oh, om] = openTime.split(':').map(Number);
  const [ch, cm] = closeTime.split(':').map(Number);
  const open = oh * 60 + om;
  const close = ch * 60 + cm;
  return minutes >= open && minutes < close;
}

function MapController({
  userPosition,
  locked,
  focusBranchId,
  branches,
}: {
  userPosition: [number, number] | null;
  locked: boolean;
  focusBranchId: number | null;
  branches: Branch[];
}) {
  const map = useMap();
  const prevFocus = useRef<number | null>(null);

  useEffect(() => {
    if (userPosition) {
      const validBranches = branches.filter((b) => hasValidCoordinates(b));
      if (validBranches.length > 0) {
        const allPoints = validBranches.map((b) => [Number(b.lat), Number(b.lng)] as L.LatLngTuple);
        allPoints.push(userPosition);
        const bounds = L.latLngBounds(allPoints);
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14, duration: 1.5 });
      } else {
        map.flyTo(userPosition, 13, { duration: 1.5 });
      }
    } else {
      map.setView(DEFAULT_CENTER, 12);
    }
  }, [userPosition, branches, map]);

  useEffect(() => {
    const handlers = [
      map.dragging,
      map.scrollWheelZoom,
      map.doubleClickZoom,
      map.boxZoom,
      map.keyboard,
      map.touchZoom,
    ];

    handlers.forEach((handler) => {
      if (locked) handler.disable();
      else handler.enable();
    });
  }, [locked, map]);

  useEffect(() => {
    if (focusBranchId && focusBranchId !== prevFocus.current) {
      const branch = branches.find((b) => b.id === focusBranchId);
      if (branch && hasValidCoordinates(branch)) {
        map.flyTo([Number(branch.lat), Number(branch.lng)], 16, { duration: 1 });
      }
      prevFocus.current = focusBranchId;
    }
  }, [focusBranchId, branches, map]);

  return null;
}

function UserMarker({ position, locked }: { position: [number, number]; locked: boolean }) {
  const icon = useMemo(() => L.divIcon({
    className: '',
    html: '<div style="width:24px;height:24px;background:#3B82F6;border:3px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,.3)"></div>',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  }), []);
  return (
    <Marker position={position} icon={icon} interactive={!locked}>
      <Popup>Posisi kamu</Popup>
    </Marker>
  );
}

function BranchMarker({ branch }: { branch: Branch }) {
  const position: L.LatLngTuple = [Number(branch.lat), Number(branch.lng)];
  const open = isOpenNow(branch.openTime, branch.closeTime);
  const icon = useMemo(() => L.divIcon({
    className: '',
    html: '<div style="width:32px;height:32px;background:#bc95c4;border:3px solid white;border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-size:14px;box-shadow:0 2px 6px rgba(0,0,0,.3)">🏪</div>',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  }), []);
  return (
    <Marker position={position} icon={icon} interactive>
      <Popup>
        <div className="text-sm" style={{ minWidth: '180px' }}>
          <strong className="text-[#bc95c4]">{branch.name}</strong>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-accent-gold">★ {branch.rating || 'N/A'}</span>
            <span className={`text-xs font-medium ${open ? 'text-success' : 'text-text-muted'}`}>
              {open ? '● Open Now' : '● Closed'}
            </span>
          </div>
          <div className="text-xs text-text-muted mt-1">{branch.address}</div>
          <div className="flex justify-between text-xs text-text-muted mt-1.5">
            <span>{branch.distance !== null && branch.distance !== undefined ? `${branch.distance} km` : ''}</span>
            {branch.openTime && branch.closeTime && <span>{branch.openTime} - {branch.closeTime}</span>}
          </div>
          <Link
            href={`/find-nearby/${branch.id}`}
            className="mt-2 block w-full text-center text-xs rounded-full border border-primary-deep text-[#bc95c4] py-1.5 hover:bg-purple-50"
          >
            View Details →
          </Link>
        </div>
      </Popup>
    </Marker>
  );
}

interface MapViewProps {
  branches: Branch[];
  userPosition: [number, number] | null;
  locked: boolean;
  focusBranchId?: number | null;
}

export default function MapView({ branches, userPosition, locked, focusBranchId }: MapViewProps) {
  return (
    <MapContainer
      center={userPosition || DEFAULT_CENTER}
      zoom={12}
      minZoom={5}
      maxBounds={INDONESIA_BOUNDS}
      maxBoundsViscosity={1.0}
      className="find-nearby-map h-full w-full z-0"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
      />
      <MapController userPosition={userPosition} locked={locked} focusBranchId={focusBranchId ?? null} branches={branches} />
      {userPosition && <UserMarker position={userPosition} locked={locked} />}
      {branches
        .filter((b) => b.isActive !== false && hasValidCoordinates(b))
        .map((b) => (
          <BranchMarker key={b.id} branch={b} />
        ))}
    </MapContainer>
  );
}
