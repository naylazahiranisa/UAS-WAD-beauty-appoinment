'use client';
import { useEffect, useState, useMemo } from 'react';
import { api } from '@/lib/api';
import Modal from '@/components/Modal';
import { formatPrice } from '@/lib/format';

const PAGE_SIZE = 10;

const statusColors: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-800',
  CONFIRMED: 'bg-purple-100 text-purple-800',
  COMPLETED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

const statusLabel = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

export default function AdminCustomers() {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<any>(null);

  useEffect(() => { api.admin.users().then(setUsers).catch(() => {}); }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return users;
    const q = search.toLowerCase();
    return users.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  }, [users, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = useMemo(() => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [filtered, page]);
  const from = filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, filtered.length);

  const avatarFallback = (name: string) => name.charAt(0).toUpperCase();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-dark">Manage Customers</h1>
          <p className="text-text-muted text-sm">View registered customers and their booking activity.</p>
        </div>
        <input
          className="w-72 border border-border-light rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      <div className="bg-white rounded-2xl border border-border-light overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-light bg-bg-lavender">
                <th className="text-left px-4 py-3 font-medium text-text-dark">Customer</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Email</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Phone</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Total Bookings</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Total Spent</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Joined</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-text-muted">No customers found</td></tr>
              ) : paged.map((u: any) => (
                <tr key={u.id} className="border-b border-border-light hover:bg-purple-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary-medium flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-semibold text-primary-deep">{avatarFallback(u.name)}</span>
                      </div>
                      <span className="font-medium text-text-dark">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-text-muted">{u.email}</td>
                  <td className="px-4 py-3 text-text-muted">{u.phone || '-'}</td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-text-dark">{u._count?.bookings ?? 0}</span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-accent-gold">{formatPrice(u.totalSpent ?? 0)}</td>
                  <td className="px-4 py-3 text-text-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => { setDetail(u); }}
                      className="text-xs font-medium text-primary-deep hover:text-primary-deep bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-lg transition-colors"
                    >View Details</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length > PAGE_SIZE && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border-light text-sm text-text-muted">
            <span>Showing {from} to {to} of {filtered.length} entries</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="px-3 py-1 rounded-lg border border-border-light hover:bg-bg-lavender disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >Prev</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).slice(
                Math.max(0, Math.min(page - 3, totalPages - 5)),
                Math.min(totalPages, Math.max(5, page + 2)),
              ).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${p === page ? 'bg-primary-medium text-primary-deep' : 'hover:bg-bg-lavender text-text-muted'}`}
                >{p}</button>
              ))}
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="px-3 py-1 rounded-lg border border-border-light hover:bg-bg-lavender disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >Next</button>
            </div>
          </div>
        )}
      </div>

      <Modal open={!!detail} onClose={() => setDetail(null)} wide>
        {detail && (
          <>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-full bg-primary-medium flex items-center justify-center flex-shrink-0">
                <span className="text-xl font-bold text-primary-deep">{avatarFallback(detail.name)}</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-text-dark">{detail.name}</h3>
                <p className="text-sm text-text-muted">{detail.email}</p>
                {detail.phone && <p className="text-sm text-text-muted">{detail.phone}</p>}
              </div>
            </div>

            <div className="flex gap-4 mb-6">
              <div className="flex-1 bg-bg-lavender rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-primary-deep">{detail._count?.bookings ?? 0}</div>
                <div className="text-xs text-text-muted mt-1">Total Bookings</div>
              </div>
              <div className="flex-1 bg-bg-lavender rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-accent-gold">{formatPrice(detail.totalSpent ?? 0)}</div>
                <div className="text-xs text-text-muted mt-1">Total Spent</div>
              </div>
              <div className="flex-1 bg-bg-lavender rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-text-dark">{new Date(detail.createdAt).toLocaleDateString()}</div>
                <div className="text-xs text-text-muted mt-1">Member Since</div>
              </div>
            </div>

            <h4 className="font-semibold text-text-dark mb-3">Booking History</h4>

            {(!detail.bookings || detail.bookings.length === 0) ? (
              <p className="text-sm text-text-muted text-center py-8">No bookings yet.</p>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {detail.bookings.map((b: any) => (
                  <div key={b.id} className="border border-border-light rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium text-text-dark text-sm">{b.service?.name || 'Service'}</div>
                      <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${statusColors[b.status] || 'bg-gray-100 text-gray-700'}`}>{statusLabel(b.status)}</span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-muted">
                      <span>Branch: {b.branch?.name || '-'}</span>
                      <span>Date: {new Date(b.date).toLocaleDateString()}</span>
                      <span>Time: {b.timeStart}</span>
                      {b.therapist && <span>Therapist: {b.therapist.name}</span>}
                      <span className="font-semibold text-accent-gold">{formatPrice(b.total ?? 0)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </Modal>
    </div>
  );
}
