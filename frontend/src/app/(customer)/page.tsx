'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ServiceCard from '@/components/ServiceCard';
import { api } from '@/lib/api';

export default function Home() {
  const [services, setServices] = useState<any[]>([]);
  const [apiError, setApiError] = useState(false);

  useEffect(() => {
    api.services.featured()
      .then(setServices)
      .catch(() => { setApiError(true); });
  }, []);

  return (
    <div>
      <section className="max-w-[1280px] mx-auto px-10 pt-16 pb-8 flex items-center gap-12">
        <div className="w-[45%]">
          <h1 className="text-5xl font-extrabold text-[#bc95c4] leading-tight">
            Elevate Your<br />Natural Beauty
          </h1>
          <p className="text-text-muted mt-4 leading-relaxed">
            Book your next pampering session at a branch near you. Experience serene environments and high-end services designed to help you relax and rejuvenate.
          </p>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 mt-6 bg-primary-medium text-primary-deep px-8 py-3 rounded-full font-medium hover:bg-primary-deep hover:text-white transition-colors"
          >
            Book Now →
          </Link>
        </div>
        <div className="w-[55%]">
          <img
            src="/images/hero-salon.jpg"
            alt="Interior ruang perawatan salon dengan nuansa pink-purple dan pedicure station"
            className="rounded-3xl h-[400px] w-full object-cover"
          />
        </div>
      </section>

      <section className="bg-[#EFF4FF] pt-8 pb-12">
        <div className="max-w-[1280px] mx-auto px-10">
          <h2 className="text-center text-3xl font-bold text-[#bc95c4]">Featured Services</h2>
          <p className="text-center text-text-dark mt-2 mb-8">Discover our most popular treatments designed for ultimate relaxation.</p>
          {apiError && (
            <p className="text-center text-sm text-error mb-4">Gagal memuat layanan. Pastikan backend berjalan di port 4000.</p>
          )}
          <div className="grid grid-cols-3 gap-6">
            {services.slice(0, 3).map((s: any) => (
              <ServiceCard key={s.id} {...s} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
