import Badge from './Badge';
import Link from 'next/link';
import { formatPrice } from '@/lib/format';

const borderColors: Record<string, string> = {
  PENDING: 'border-l-amber-400',
  CONFIRMED: 'border-l-purple-500',
  COMPLETED: 'border-l-gray-400',
  CANCELLED: 'border-l-red-500 opacity-60',
};

interface BookingCardProps {
  booking: any;
  onCancel?: (id: number) => void;
  onReview?: (booking: any) => void;
}

export default function BookingCard({ booking, onCancel, onReview }: BookingCardProps) {
  const border = borderColors[booking.status] || 'border-l-gray-300';
  const d = new Date(booking.date);
  const month = d.toLocaleDateString('en-US', { month: 'short' });
  const day = d.getDate();
  const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });

  return (
    <div className={`bg-white rounded-2xl shadow-sm border border-border-light border-l-4 ${border} p-5`}>
      <div className="flex items-start justify-between mb-3">
        <Badge status={booking.status} />
        <span className="font-bold text-text-dark">{formatPrice(booking.total)}</span>
      </div>
      {booking.bookingCode && (
        <div className="text-xs text-text-muted font-mono tracking-wider mb-1">Code: {booking.bookingCode}</div>
      )}
      <h3 className="font-semibold text-base">{booking.service?.name}</h3>
      <p className="text-sm text-text-muted flex items-center gap-1 mt-1">🏪 {booking.branch?.name}</p>
      <div className="bg-bg-lavender rounded-xl p-3 mt-3 flex items-center gap-3">
        <div className="text-center">
          <div className="text-xs text-text-muted uppercase">{month}</div>
          <div className="text-2xl font-bold text-[#bc95c4]">{day}</div>
        </div>
        <div className="text-sm">
          <div className="font-medium">{dayName}</div>
          <div className="text-text-muted">{booking.timeStart} - {booking.timeEnd}</div>
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        {booking.status === 'PENDING' && (
          <>
            <button onClick={() => onCancel?.(booking.id)} className="flex-1 text-center text-sm py-2 rounded-full border border-gray-300 text-text-muted hover:bg-gray-50">Cancel Booking</button>
            <Link href={`/my-bookings?reschedule=${booking.id}`} className="flex-1 text-center text-sm py-2 rounded-full border border-primary-deep text-[#bc95c4] hover:bg-purple-50">Reschedule</Link>
          </>
        )}
        {booking.status === 'CONFIRMED' && (
          <Link href={`/my-bookings/${booking.id}`} className="flex-1 text-center text-sm py-2 rounded-full border border-primary-deep text-[#bc95c4] hover:bg-purple-50">View Details</Link>
        )}
        {booking.status === 'COMPLETED' && (
          <>
            {!booking.review && (
              <button onClick={() => onReview?.(booking)} className="flex-1 text-center text-sm py-2 rounded-full border border-primary-deep text-[#bc95c4] hover:bg-purple-50">Leave Review</button>
            )}
            <Link href={`/services/${booking.serviceId}`} className="flex-1 text-center text-sm py-2 rounded-full bg-primary-medium text-primary-deep hover:bg-primary-deep hover:text-white">Rebook</Link>
          </>
        )}
      </div>
    </div>
  );
}
