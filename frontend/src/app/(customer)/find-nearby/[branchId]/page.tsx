'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { api } from '@/lib/api';
import { formatPrice } from '@/lib/format';

const BranchMiniMap = dynamic(() => import('@/components/BranchMiniMap'), { ssr: false });

export default function BranchDetail() {
  const { branchId } = useParams();
  const [branch, setBranch] = useState<any>(null);

  useEffect(() => {
    if (branchId) api.branches.detail(Number(branchId)).then(setBranch).catch(() => {});
  }, [branchId]);

  if (!branch) return <div className="p-10 text-center">Loading...</div>;

  const googleMapsUrl = `https://www.google.com/maps?q=${branch.lat},${branch.lng}`;

  return (
    <div className="max-w-[1280px] mx-auto px-10 py-8">
      <div className="rounded-3xl overflow-hidden h-[300px] bg-bg-lavender relative mb-8">
        {branch.imageUrl && (
          <img src={branch.imageUrl} alt={branch.name} className="w-full h-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-6 left-8">
          <h1 className="text-3xl font-bold text-white drop-shadow-lg">{branch.name}</h1>
        </div>
      </div>
      <div className="flex gap-8">
        <div className="w-[35%]">
          <div className="bg-white rounded-2xl border border-border-light p-6">
            <h3 className="font-semibold text-text-dark mb-4">Branch Details</h3>
            <p className="text-sm text-text-muted flex items-start gap-2 mb-3">
              <span>📍</span> <span>{branch.address}</span>
            </p>
            <p className="text-sm text-text-muted flex items-center gap-2 mb-3">
              <span>📞</span> <span>{branch.phone}</span>
            </p>
            <p className="text-sm text-text-muted flex items-center gap-2">
              <span>🕐</span> <span>{branch.openTime} - {branch.closeTime}</span>
            </p>
            <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className="block mt-4 text-sm text-[#bc95c4] text-right">Get Directions ↗</a>
          </div>
          {branch.lat && branch.lng && (
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 rounded-2xl border-2 border-primary-medium overflow-hidden h-[200px] block cursor-pointer transition-shadow hover:shadow-lg relative group"
            >
              <BranchMiniMap lat={branch.lat} lng={branch.lng} />
              <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm text-xs font-medium px-2.5 py-1 rounded-md shadow-sm pointer-events-none">
                {branch.name}
              </div>
            </a>
          )}
        </div>
        <div className="flex-1">
          <div className="bg-white rounded-2xl border border-border-light p-6">
            <h3 className="font-semibold text-text-dark mb-4">Available Services</h3>
            <div className="grid grid-cols-2 gap-4">
              {branch.services?.map((s: any) => (
                <Link key={s.id} href={`/services/${s.id}`} className="border border-border-light rounded-xl p-4 hover:border-primary-deep transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{s.name}</span>
                    <span className="text-accent-gold font-bold">{formatPrice(s.price)}</span>
                  </div>
                  <p className="text-xs text-text-muted mt-1">{s.durationMins} min • {s.category}</p>
                </Link>
              ))}
            </div>
          </div>
          {branch.therapists?.length > 0 && (
            <div className="bg-white rounded-2xl border border-border-light p-6 mt-6">
              <h3 className="font-semibold text-text-dark mb-4">Featured Therapists</h3>
              <div className="flex gap-4">
                {branch.therapists.map((t: any) => (
                  <div key={t.id} className="flex flex-col items-center">
                    <div className="w-14 h-14 rounded-full bg-primary-medium flex items-center justify-center text-lg">👤</div>
                    <span className="text-xs mt-1 font-medium">{t.name.split(' ')[0]}</span>
                    <span className="text-xs text-text-muted">{t.level}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="mt-8 bg-bg-lavender rounded-2xl py-4 text-center text-sm text-text-muted">
        Next available slot: Today, 3:00 PM
      </div>
    </div>
  );
}
