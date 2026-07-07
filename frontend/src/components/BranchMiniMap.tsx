'use client';

import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';

const icon = L.divIcon({
  className: '',
  html: '<div style="width:32px;height:32px;background:#bc95c4;border:3px solid white;border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-size:14px;box-shadow:0 2px 6px rgba(0,0,0,.3)">🏪</div>',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

export default function BranchMiniMap({ lat, lng }: { lat: number; lng: number }) {
  return (
    <MapContainer
      center={[lat, lng]}
      zoom={15}
      zoomControl={false}
      dragging={false}
      scrollWheelZoom={false}
      doubleClickZoom={false}
      boxZoom={false}
      keyboard={false}
      touchZoom={false}
      attributionControl={false}
      className="h-full w-full"
      style={{ minHeight: '200px' }}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://carto.com/">CARTO</a>'
      />
      <Marker position={[lat, lng]} icon={icon} />
    </MapContainer>
  );
}
