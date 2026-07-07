'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import FilterPill from '@/components/FilterPill';
import BookingCard from '@/components/BookingCard';
import Modal from '@/components/Modal';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

const tabs = ['All', 'Upcoming', 'Past'];

export default function MyBookings() {
  const router = useRouter();
  const { user, token } = useAuthStore();
  const [bookings, setBookings] = useState<any[]>([]);
  const [tab, setTab] = useState('all');
  const [reviewModal, setReviewModal] = useState(false);
  const [reviewBooking, setReviewBooking] = useState<any>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    api.bookings.my().then(setBookings).catch(() => {});
  }, [user, router]);

  const filtered = bookings.filter((b) => {
    if (tab === 'upcoming') return b.status === 'PENDING' || b.status === 'CONFIRMED';
    if (tab === 'past') return b.status === 'COMPLETED' || b.status === 'CANCELLED';
    return true;
  });

  const handleCancel = async (id: number) => {
    if (!confirm('Cancel this booking?')) return;
    try {
      await api.bookings.cancel(id);
      setBookings((prev) => prev.map((b) => b.id === id ? { ...b, status: 'CANCELLED' } : b));
    } catch (err: any) { alert(err.message); }
  };

  const handleReview = (booking: any) => {
    setReviewBooking(booking);
    setRating(5);
    setComment('');
    setReviewModal(true);
  };

  const submitReview = async () => {
    if (!reviewBooking) return;
    try {
      await api.reviews.create({ bookingId: reviewBooking.id, rating, comment: comment || undefined });
      setReviewModal(false);
      setReviewBooking(null);
    } catch (err: any) { alert(err.message); }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-10 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-text-dark">My Appointment History</h1>
          <p className="text-text-muted mt-1">View and manage your bookings</p>
        </div>
        <div className="flex gap-2">
          {tabs.map((t) => (
            <FilterPill key={t} label={t} active={tab === t.toLowerCase()} onClick={() => setTab(t.toLowerCase())} />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-6">
        {filtered.map((b) => (
          <BookingCard key={b.id} booking={b} onCancel={handleCancel} onReview={handleReview} />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-3 text-center py-16 text-text-muted">No bookings found</div>
        )}
      </div>

      <Modal open={reviewModal} onClose={() => setReviewModal(false)}>
        <h3 className="text-lg font-bold text-text-dark mb-4">Leave a Review</h3>
        <p className="text-sm text-text-muted mb-4">{reviewBooking?.service?.name}</p>
        <div className="flex gap-2 justify-center mb-4 text-2xl">
          {[1, 2, 3, 4, 5].map((r) => (
            <button key={r} onClick={() => setRating(r)} className={r <= rating ? 'text-accent-gold' : 'text-gray-300'}>★</button>
          ))}
        </div>
        <textarea
          className="w-full border border-border-light rounded-xl p-3 text-sm resize-none h-24 focus:outline-none focus:border-primary-medium"
          placeholder="Share your experience..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        <button onClick={submitReview} className="w-full mt-4 bg-primary-medium text-primary-deep py-3 rounded-full font-medium">Submit Review</button>
      </Modal>
    </div>
  );
}
