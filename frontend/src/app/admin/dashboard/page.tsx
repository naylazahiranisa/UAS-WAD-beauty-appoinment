'use client';
import { useEffect, useState, useCallback } from 'react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { formatPrice } from '@/lib/format';
import { useRouter } from 'next/navigation';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Area } from 'recharts';

export default function AdminDashboard() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [trends, setTrends] = useState<any[]>([]);
  const [days, setDays] = useState(7);

  const fetchTrends = useCallback(async (d: number) => {
    try {
      const data = await api.admin.trends(d);
      setTrends(data);
    } catch { setTrends([]); }
  }, []);

  useEffect(() => {
    if (user && user.role !== 'ADMIN') { router.push('/'); return; }
    api.admin.dashboard().then(setStats).catch(() => {});
    api.admin.bookings().then(setBookings).catch(() => {});
    fetchTrends(days);
  }, [user, router, days, fetchTrends]);

  if (!stats) return <div className="text-center py-20 text-text-muted">Loading...</div>;

  const daysMap: Record<number, number> = { 7: 7, 30: 30, 90: 90 };

  const statCards = [
    { label: 'Total Bookings', value: stats.totalBookings, trend: '↗ 12%', color: 'text-success', icon: '📅' },
    { label: 'Pending Requests', value: stats.pendingRequests, trend: '↘ 4%', color: 'text-error', icon: '⏳' },
    { label: 'Active Branches', value: stats.activeBranches, trend: '', color: '', icon: '🏪' },
    { label: 'Total Revenue', value: formatPrice(stats.totalRevenue ?? 0), trend: '↗ 18%', color: 'text-success', icon: '💰' },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-dark">Overview</h1>
          <p className="text-text-muted text-sm">Here&apos;s what&apos;s happening at your branches today.</p>
        </div>
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="border border-border-light rounded-lg px-4 py-2 text-sm bg-white"
        >
          <option value={7}>Last 7 Days</option>
          <option value={30}>Last 30 Days</option>
          <option value={90}>Last 90 Days</option>
        </select>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-8">
        {statCards.map((c, i) => (
          <div key={i} className="bg-white rounded-2xl border border-border-light p-5">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-lg">{c.icon}</div>
              {c.trend && <span className={`text-xs font-medium ${c.color}`}>{c.trend}</span>}
            </div>
            <div className="text-2xl font-bold text-text-dark mt-3">{c.value}</div>
            <div className="text-sm text-text-muted">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-6">
        <div className="flex-[2] bg-white rounded-2xl border border-border-light p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Booking Trends</h3>
            <a href="/admin/bookings" className="text-sm text-[#bc95c4]">View Report →</a>
          </div>
          <div className="h-[200px]">
            {trends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trends} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#bc95c4" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#bc95c4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E9FA" />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#8E8E9A' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#8E8E9A' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: '1px solid #E8E9FA', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
                    labelStyle={{ fontWeight: 600, color: '#1A1A2E' }}
                  />
                  <Area type="monotone" dataKey="count" fill="url(#colorCount)" stroke="none" />
                  <Line type="monotone" dataKey="count" stroke="#bc95c4" strokeWidth={2} dot={{ fill: '#bc95c4', r: 3 }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center bg-bg-lavender rounded-xl text-text-muted text-sm">
                No booking data available
              </div>
            )}
          </div>
        </div>
        <div className="flex-1 bg-white rounded-2xl border border-border-light p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Recent Bookings</h3>
            <button className="text-text-muted">⋮</button>
          </div>
          <div className="space-y-3">
            {bookings.slice(0, 4).map((b: any) => (
              <div key={b.id} className="flex items-start gap-3 pb-3 border-b border-border-light last:border-0">
                <div className="w-8 h-8 rounded-full bg-primary-medium flex items-center justify-center text-xs font-bold text-primary-deep">
                  {b.user?.name?.[0] || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium truncate">{b.user?.name}</span>
                    <span className="text-xs text-text-muted">{new Date(b.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs text-text-muted truncate">{b.service?.name}</p>
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                  b.status === 'PENDING' ? 'bg-amber-100 text-amber-800' :
                  b.status === 'CONFIRMED' ? 'bg-purple-100 text-purple-800' :
                  b.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                }`}>{b.status}</span>
              </div>
            ))}
          </div>
          <a href="/admin/bookings" className="block text-sm text-[#bc95c4] mt-4">View All Bookings →</a>
        </div>
      </div>
    </div>
  );
}
