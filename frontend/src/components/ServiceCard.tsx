'use client';
import Link from 'next/link';
import { useState } from 'react';
import { formatPrice } from '@/lib/format';

interface ServiceCardProps {
  id: number;
  name: string;
  durationMins: number;
  price: number;
  description?: string;
  imageUrl?: string;
  category?: string;
}

export default function ServiceCard({ id, name, durationMins, price, description, category, imageUrl }: ServiceCardProps) {
  const [imgError, setImgError] = useState(false);
  const showImg = imageUrl && !imgError;
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border-light overflow-hidden">
      <div className="h-40 bg-bg-lavender relative overflow-hidden">
        {showImg ? (
          <img src={imageUrl} alt={name} className="w-full h-full object-cover" onError={() => setImgError(true)} />
        ) : (
          <div className="flex items-center justify-center h-full text-4xl">💆</div>
        )}
        <span className="absolute top-3 right-3 bg-white/90 text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1">
          🕐 {durationMins}m
        </span>
      </div>
      <div className="p-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-base text-text-dark">{name}</h3>
          <span className="text-accent-gold font-bold text-lg">{formatPrice(price)}</span>
        </div>
        {category && <span className="text-xs text-text-muted uppercase tracking-wide">{category}</span>}
        {description && <p className="text-sm text-text-muted mt-2 line-clamp-2">{description}</p>}
        <Link
          href={`/services/${id}`}
          className="mt-4 block w-full text-center bg-primary-medium text-primary-deep py-2.5 rounded-full text-sm font-medium hover:bg-primary-deep hover:text-white transition-colors"
        >
          Book Now →
        </Link>
      </div>
    </div>
  );
}
