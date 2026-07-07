'use client';
import { useEffect, useState } from 'react';
import FilterPill from '@/components/FilterPill';
import ServiceCard from '@/components/ServiceCard';
import { api } from '@/lib/api';

const categories = ['All', 'Facial', 'Massage', 'Nails', 'Hair'];

export default function Services() {
  const [services, setServices] = useState<any[]>([]);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.services.list(category, search).then(setServices).catch(() => {});
  }, [category, search]);

  return (
    <div className="max-w-[1280px] mx-auto px-10 py-8">
      <h1 className="text-3xl font-bold text-text-dark">Our Services</h1>
      <p className="text-text-muted mt-2 mb-6">Browse our premium beauty and wellness services</p>

      <div className="bg-white rounded-2xl shadow-sm border border-border-light p-4 mb-8 flex items-center gap-4">
        <div className="flex gap-2">
          {categories.map((c) => (
            <FilterPill key={c} label={c} active={category === (c === 'All' ? 'all' : c)} onClick={() => setCategory(c === 'All' ? 'all' : c)} />
          ))}
        </div>
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Search services..."
            className="w-full pl-10 pr-4 py-2 rounded-full border border-border-light text-sm focus:outline-none focus:border-primary-medium"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="absolute left-4 top-2 text-text-muted">🔍</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {services.map((s: any) => (
          <ServiceCard key={s.id} {...s} />
        ))}
      </div>
    </div>
  );
}
