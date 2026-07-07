'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import FilterPill from '@/components/FilterPill';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false });

interface Branch {
  id: number;
  name: string;
  address: string;
  lat: number | string;
  lng: number | string;
  rating?: number | null;
  openTime: string;
  closeTime: string;
  isActive?: boolean;
}

interface BranchWithDistance extends Branch {
  distance: number | null;
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const LS_KEY = 'find_nearby_location_granted';
const LS_POS = 'find_nearby_last_pos';

export default function FindNearby() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [userPosition, setUserPosition] = useState<[number, number] | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [locationChecked, setLocationChecked] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('nearest');
  const [focusBranchId, setFocusBranchId] = useState<number | null>(null);

  const { user, token, loadProfile, loading } = useAuthStore();

  useEffect(() => {
    api.branches.list().then(setBranches).catch(() => {});
  }, []);

  useEffect(() => {
    if (token && !user && !loading) {
      loadProfile();
    }
  }, [token, user, loading, loadProfile]);

  const silentGeolocation = useCallback(() => {
    console.log('[LOCATION] silentGeolocation: calling getCurrentPosition...');
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      console.log('[LOCATION] silentGeolocation: geolocation not available');
      setLocationChecked(true);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        console.log('[LOCATION] silentGeolocation SUCCESS:', lat, lng);
        setUserPosition([lat, lng]);
        setLocationChecked(true);
      },
      (err) => {
        console.log('[LOCATION] silentGeolocation ERROR:', err.code, err.message);
        setLocationChecked(true);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, []);

  useEffect(() => {
    if (token && (loading || !user)) {
      console.log('[LOCATION] auth effect: waiting for user profile...', { token, loading, hasUser: !!user });
      return;
    }

    console.log('[LOCATION] auth effect: running check', {
      user: user ? { id: user.id, permissionGranted: user.locationPermissionGranted, lat: user.lastLatitude, lng: user.lastLongitude } : null,
      hasToken: !!token,
    });

    if (user && user.locationPermissionGranted === true) {
      console.log('[LOCATION] User permission = true in DB');
      if (user.lastLatitude && user.lastLongitude) {
        console.log('[LOCATION] Using stored DB coords:', user.lastLatitude, user.lastLongitude);
        setUserPosition([user.lastLatitude, user.lastLongitude]);
      } else {
        console.log('[LOCATION] No stored DB coords, will try silent fetch');
      }
      silentGeolocation();
      return;
    }

    if (user && user.locationPermissionGranted === false) {
      console.log('[LOCATION] User permission = false in DB (previously denied)');
      setLocationChecked(true);
      return;
    }

    if (!token) {
      const ls = localStorage.getItem(LS_KEY);
      console.log('[LOCATION] Guest LS_KEY value:', ls);
      if (ls === 'granted') {
        const posStr = localStorage.getItem(LS_POS);
        console.log('[LOCATION] Guest LS_POS:', posStr);
        if (posStr) {
          try {
            const { lat, lng } = JSON.parse(posStr);
            console.log('[LOCATION] Using stored guest coords:', lat, lng);
            setUserPosition([lat, lng]);
          } catch {}
        }
        silentGeolocation();
        return;
      }
      if (ls === 'denied') {
        console.log('[LOCATION] Guest previously denied');
        setLocationChecked(true);
        return;
      }
    }

    console.log('[LOCATION] First visit — showing modal');
    setShowModal(true);
    setLocationChecked(true);
  }, [user, token, loading, silentGeolocation]);

  const requestLocation = useCallback(() => {
    console.log('[LOCATION] requestLocation: user clicked Allow');
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      console.log('[LOCATION] requestLocation: geolocation not available');
      setShowModal(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        console.log('[LOCATION] requestLocation SUCCESS:', lat, lng);
        setUserPosition([lat, lng]);
        setShowModal(false);
        if (user?.id && token) {
          console.log('[LOCATION] Saving to DB for user', user.id);
          api.auth.updateLocation({ locationPermissionGranted: true, lastLatitude: lat, lastLongitude: lng }).catch(() => {});
        } else {
          console.log('[LOCATION] Saving to LS for guest');
          localStorage.setItem(LS_KEY, 'granted');
          localStorage.setItem(LS_POS, JSON.stringify({ lat, lng }));
        }
      },
      (err) => {
        console.log('[LOCATION] requestLocation ERROR:', err.code, err.message);
        setUserPosition(null);
        setShowModal(false);
        if (user?.id && token) {
          api.auth.updateLocation({ locationPermissionGranted: false }).catch(() => {});
        } else {
          localStorage.setItem(LS_KEY, 'denied');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, [user, token]);

  const handleManualEntry = useCallback(() => {
    console.log('[LOCATION] handleManualEntry');
    setUserPosition(null);
    setShowModal(false);
    if (user?.id && token) {
      api.auth.updateLocation({ locationPermissionGranted: false }).catch(() => {});
    } else {
      localStorage.setItem(LS_KEY, 'denied');
    }
  }, [user, token]);

  const branchesWithDistance: BranchWithDistance[] = branches
    .filter((b) => b.isActive !== false)
    .map((b) => ({
      ...b,
      distance: userPosition
        ? Math.round(haversineKm(userPosition[0], userPosition[1], Number(b.lat), Number(b.lng)) * 10) / 10
        : null,
    }));

  const filtered = branchesWithDistance
    .filter((b) => b.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (filter === 'rating') return (b.rating || 0) - (a.rating || 0);
      const da = a.distance ?? 99999;
      const db = b.distance ?? 99999;
      return da - db || a.id - b.id;
    });

  useEffect(() => {
    console.log('[DEBUG] branches FROM API (raw):', branches.map(b => ({ id: b.id, name: b.name, lat: b.lat, lng: b.lng, isActive: b.isActive })));
    console.log('[DEBUG] branchesWithDistance (what Map renders):', branchesWithDistance.length, branchesWithDistance.map(b => b.name));
    console.log('[DEBUG] filtered (what List renders):', filtered.length, filtered.map(b => `${b.id}:${b.name} d=${b.distance}`));
  }, [branches, branchesWithDistance, filtered]);

  const isMapLocked = !userPosition;

  return (
    <div className="flex h-[calc(100vh-64px)]">
      <div className="w-[35%] shrink-0 overflow-y-auto border-r border-border-light bg-white p-6">
        <h2 className="text-xl font-bold text-text-dark mb-4">Salons near you</h2>
        <div className="relative mb-4">
          <input
            type="text"
            placeholder="Search by location or salon name"
            className="w-full pl-10 pr-4 py-2.5 rounded-full border border-border-light text-sm focus:outline-none focus:border-primary-medium"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="absolute left-4 top-2.5 text-text-muted">🔍</span>
        </div>
        <div className="flex gap-2 mb-6">
          <FilterPill label="Nearest first" active={filter === 'nearest'} onClick={() => setFilter('nearest')} />
          <FilterPill label="Top Rated" active={filter === 'rating'} onClick={() => setFilter('rating')} />
        </div>
        <div className="space-y-4">
          {filtered.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-2xl border border-border-light p-4 shadow-sm cursor-pointer transition-shadow hover:shadow-md"
              onClick={() => setFocusBranchId(b.id)}
            >
              <div className="flex items-start justify-between">
                <h3 className="font-semibold text-text-dark">{b.name}</h3>
                <span className="text-sm text-accent-gold">★ {b.rating || 'N/A'}</span>
              </div>
              <p className="text-sm text-text-muted mt-1">{b.address}</p>
              <div className="grid grid-cols-2 gap-2 mt-3 text-xs text-text-muted">
                <span>📍 {b.distance !== null ? `${b.distance} km away` : 'Jarak tidak tersedia'}</span>
                <span>🕐 {b.openTime} - {b.closeTime}</span>
                <span>🚗 {b.distance !== null ? `${Math.round(b.distance / 30 * 60)} min drive` : '-'}</span>
                <span className="text-success flex items-center gap-1">● Open Now</span>
              </div>
              <Link
                href={`/find-nearby/${b.id}`}
                className="mt-3 block w-full text-center text-sm py-2 rounded-full border border-primary-deep text-[#bc95c4] hover:bg-purple-50"
                onClick={(e) => e.stopPropagation()}
              >
                View Details
              </Link>
            </div>
          ))}
        </div>
      </div>
      <div className="flex-1 min-w-0 relative overflow-hidden">
        <MapView
          branches={branchesWithDistance}
          userPosition={userPosition}
          locked={isMapLocked}
          focusBranchId={focusBranchId}
        />
        {userPosition ? (
          <div className="pointer-events-none absolute top-4 left-4 bg-white px-4 py-2 rounded-lg shadow text-sm font-medium z-[1000]">
            {branchesWithDistance.length} salon ditemukan
          </div>
        ) : locationChecked && !showModal ? (
          <div className="pointer-events-none absolute top-4 left-4 bg-white px-4 py-2 rounded-lg shadow text-sm font-semibold text-text-dark z-[1000]">
            Lokasi tidak tersedia
          </div>
        ) : null}
        {isMapLocked && (
          <div className="absolute inset-0 z-[900] bg-white/35 backdrop-blur-[1px] cursor-not-allowed" aria-hidden="true" />
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-lg w-full max-w-md mx-4 p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-primary-medium flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl text-primary-deep">📍</span>
            </div>
            <h3 className="text-xl font-bold text-text-dark">Find Salons Near You</h3>
            <p className="text-sm text-text-muted mt-2">
              Allow location access to instantly find the best beauty appointments in your area.
            </p>
            <button
              onClick={requestLocation}
              className="w-full mt-6 bg-primary-medium text-primary-deep py-3 rounded-full font-medium hover:bg-primary-deep hover:text-white transition-colors"
            >
              Allow Location Access
            </button>
            <button
              onClick={handleManualEntry}
              className="w-full mt-3 text-sm text-text-muted hover:text-text-dark transition-colors"
            >
              Enter Location Manually
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
