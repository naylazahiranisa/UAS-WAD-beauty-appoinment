'use client';
import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { formatPrice } from '@/lib/format';

const timeSlots = ['09:00', '10:00', '10:30', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];

export default function ServiceDetail() {
  const { serviceId } = useParams();
  const router = useRouter();
  const { user, token } = useAuthStore();
  const [service, setService] = useState<any>(null);
  const [therapists, setTherapists] = useState<any[]>([]);
  const [selectedTherapist, setSelectedTherapist] = useState<number | null>(null);
  const [date, setDate] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  useEffect(() => {
    if (!serviceId) return;
    api.services.detail(Number(serviceId)).then((s) => {
      setService(s);
      if (s.branchId) {
        api.therapists.byBranch(s.branchId).then(setTherapists).catch(() => {});
      }
    }).catch(() => {});
  }, [serviceId]);

  useEffect(() => {
    if (token && user && user.role !== 'CUSTOMER') {
      router.push('/login');
    }
  }, [token, user, router]);

  const handleConfirm = useCallback(async () => {
    if (!user || user.role !== 'CUSTOMER' || !selectedTime) return;
    const start = selectedTime;
    const mins = service?.durationMins || 60;
    const [h, m] = start.split(':').map(Number);
    const endH = h + Math.floor((m + mins) / 60);
    const endM = (m + mins) % 60;
    const end = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;

    try {
      await api.bookings.create({
        branchId: service.branchId,
        serviceId: service.id,
        therapistId: selectedTherapist,
        date: date.toISOString().split('T')[0],
        timeStart: start,
        timeEnd: end,
        subtotal: service.price,
        taxFee: Math.round(service.price * 0.1 * 100) / 100,
        total: Math.round(service.price * 1.1 * 100) / 100,
      });
      router.push('/my-bookings');
    } catch (err: any) {
      alert(err.message);
    }
  }, [user, selectedTime, selectedTherapist, service, date, router]);

  if (!service) return <div className="p-10 text-center">Loading...</div>;

  const calDays: Date[] = [];
  const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
  for (let i = 0; i < 35; i++) {
    const d = new Date(startOfMonth);
    d.setDate(d.getDate() + i);
    calDays.push(d);
  }

  return (
    <div className="max-w-[1280px] mx-auto px-10 py-8 flex gap-8">
      <div className="flex-[2]">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-text-dark">{service.name}</h1>
            <p className="text-text-muted mt-1">Premium Rejuvenation Treatment</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-accent-gold">{formatPrice(service.price)}</div>
            <div className="text-sm text-text-muted">🕐 {service.durationMins} mins</div>
          </div>
        </div>
        <div className="border-t border-border-light my-6" />
        <p className="text-text-muted leading-relaxed">{service.description}</p>

        <div className="mt-8">
          <h3 className="font-semibold text-text-dark mb-4">Select Therapist</h3>
          <div className="grid grid-cols-4 gap-3">
            {therapists.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedTherapist(t.id)}
                className={`p-4 rounded-xl border-2 text-center transition-colors ${
                  selectedTherapist === t.id ? 'border-primary-medium bg-purple-50' : 'border-border-light hover:border-primary-medium'
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-primary-medium mx-auto flex items-center justify-center text-lg">👤</div>
                <div className="text-sm font-medium mt-2">{t.name}</div>
                <div className="text-xs text-text-muted">{t.level}</div>
              </button>
            ))}
            <button
              onClick={() => setSelectedTherapist(null)}
              className={`p-4 rounded-xl border-2 text-center transition-colors ${
                selectedTherapist === null ? 'border-primary-medium bg-purple-50' : 'border-border-light hover:border-primary-medium'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-primary-medium mx-auto flex items-center justify-center text-lg">👥</div>
              <div className="text-sm font-medium mt-2">No Preference</div>
            </button>
          </div>
        </div>

        <div className="mt-8">
          <h3 className="font-semibold text-text-dark mb-4">Select Date & Time</h3>
          <div className="bg-white rounded-2xl border border-border-light p-6">
            <div className="flex items-center justify-between mb-4">
              <button onClick={() => setDate(new Date(date.getFullYear(), date.getMonth() - 1, 1))} className="text-[#bc95c4]">‹</button>
              <span className="font-medium">{date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
              <button onClick={() => setDate(new Date(date.getFullYear(), date.getMonth() + 1, 1))} className="text-[#bc95c4]">›</button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs mb-4">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <div key={i} className="font-medium text-text-muted py-1">{d}</div>
              ))}
              {calDays.map((d, i) => {
                const today = new Date();
                const isPast = d < new Date(today.getFullYear(), today.getMonth(), today.getDate());
                const isSelected = d.toDateString() === date.toDateString();
                return (
                  <button
                    key={i}
                    disabled={isPast || d.getMonth() !== date.getMonth()}
                    onClick={() => setDate(d)}
                    className={`py-2 rounded-full text-sm transition-colors ${
                      isSelected ? 'bg-primary-medium text-primary-deep' :
                      isPast || d.getMonth() !== date.getMonth() ? 'text-gray-300 cursor-not-allowed' :
                      'hover:bg-purple-50'
                    }`}
                  >
                    {d.getDate()}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-4">
            <div className="text-sm font-medium text-text-dark mb-3">☀️ Morning</div>
            <div className="flex gap-2 flex-wrap">
              {['09:00', '10:00', '10:30', '11:00'].map((t) => {
                const disabled = t === '10:30';
                return (
                  <button
                    key={t}
                    disabled={disabled}
                    onClick={() => setSelectedTime(t)}
                    className={`px-4 py-2 rounded-lg text-sm border transition-colors ${
                      selectedTime === t ? 'border-primary-deep bg-purple-50 text-primary-deep' :
                      disabled ? 'border-gray-200 text-gray-300 line-through cursor-not-allowed' :
                      'border-border-light hover:border-primary-medium'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
            <div className="text-sm font-medium text-text-dark mt-4 mb-3">🌤️ Afternoon</div>
            <div className="flex gap-2 flex-wrap">
              {['13:00', '14:00', '15:00', '16:00'].map((t) => (
                <button
                  key={t}
                  onClick={() => setSelectedTime(t)}
                  className={`px-4 py-2 rounded-lg text-sm border transition-colors ${
                    selectedTime === t ? 'border-primary-deep bg-purple-50 text-primary-deep' :
                    'border-border-light hover:border-primary-medium'
                  }`}
                >
                  {+t >= 13 ? `${t} PM` : t}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1">
        <div className="bg-white rounded-2xl border border-border-light p-6 sticky top-24">
          <h3 className="font-semibold text-lg text-text-dark mb-4">Booking Summary</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-text-muted">Service</span>
              <span className="font-medium">{service.name} ({service.durationMins}m)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Therapist</span>
              <span className="font-medium">
                {selectedTherapist ? therapists.find((t) => t.id === selectedTherapist)?.name || 'Selected' : 'No Preference'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Date</span>
              <span className="font-medium">{date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Time</span>
              <span className="font-medium">{selectedTime || 'Not selected'}</span>
            </div>
          </div>
          <div className="border-t border-border-light my-4" />
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-text-muted">Subtotal</span>
              <span>{formatPrice(service.price)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Taxes & Fees</span>
              <span>{formatPrice(Math.round(service.price * 0.1 * 100) / 100)}</span>
            </div>
          </div>
          <div className="border-t border-border-light my-4" />
          <div className="flex justify-between text-lg">
            <span className="font-bold text-text-dark">Total</span>
            <span className="font-bold text-[#bc95c4]">{formatPrice(Math.round(service.price * 1.1 * 100) / 100)}</span>
          </div>
          <button
            onClick={handleConfirm}
            disabled={!selectedTime || !user}
            className="w-full mt-6 bg-primary-medium text-primary-deep py-3 rounded-full font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary-deep hover:text-white transition-colors"
          >
            Confirm Booking →
          </button>
          <p className="text-xs text-text-muted text-center mt-2">You won&apos;t be charged yet.</p>
        </div>
      </div>
    </div>
  );
}
