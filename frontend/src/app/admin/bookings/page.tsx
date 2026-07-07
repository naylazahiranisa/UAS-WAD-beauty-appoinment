'use client';
import { useEffect, useState, useMemo } from 'react';
import { api } from '@/lib/api';

const STATUS_OPTIONS = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'] as const;

const statusColors: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-800 border-amber-300',
  CONFIRMED: 'bg-purple-100 text-purple-800 border-purple-300',
  COMPLETED: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  CANCELLED: 'bg-red-100 text-red-800 border-red-300',
};

const PAGE_SIZE = 10;

export default function AdminBookings() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [filterBranch, setFilterBranch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterCode, setFilterCode] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    api.admin.branches().then(setBranches).catch(() => {});
  }, []);

  useEffect(() => {
    api.admin.bookings({
      branchId: filterBranch ? Number(filterBranch) : undefined,
      status: filterStatus || undefined,
      date: filterDate || undefined,
    }).then((data) => { setBookings(data); setPage(1); }).catch(() => {});
  }, [filterBranch, filterStatus, filterDate]);

  const updateStatus = async (id: number, status: string) => {
    const prev = bookings.find((b) => b.id === id)?.status;
    setBookings((prevList) => prevList.map((b) => b.id === id ? { ...b, status } : b));
    try {
      await api.admin.updateBookingStatus(id, status);
    } catch (err: any) {
      setBookings((prevList) => prevList.map((b) => b.id === id ? { ...b, status: prev } : b));
      alert(err.message);
    }
  };

  const filteredByCode = useMemo(() => {
    if (!filterCode.trim()) return bookings;
    const q = filterCode.trim().toLowerCase();
    return bookings.filter((b) => b.bookingCode?.toLowerCase().includes(q));
  }, [bookings, filterCode]);

  const totalPages = Math.max(1, Math.ceil(filteredByCode.length / PAGE_SIZE));
  const paged = useMemo(() => filteredByCode.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [filteredByCode, page]);
  const from = filteredByCode.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, filteredByCode.length);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-dark">Manage Bookings</h1>
          <p className="text-text-muted text-sm">Review and update appointment statuses.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-border-light p-4 mb-6 flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="Search by code..."
          value={filterCode}
          onChange={(e) => setFilterCode(e.target.value)}
          className="border border-border-light rounded-lg px-4 py-2 text-sm bg-white min-w-[160px]"
        />
        <select
          value={filterBranch}
          onChange={(e) => setFilterBranch(e.target.value)}
          className="border border-border-light rounded-lg px-4 py-2 text-sm bg-white min-w-[160px]"
        >
          <option value="">All Branches</option>
          {branches.map((b: any) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border border-border-light rounded-lg px-4 py-2 text-sm bg-white min-w-[150px]"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>
          ))}
        </select>
        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          className="border border-border-light rounded-lg px-4 py-2 text-sm bg-white"
        />
      </div>

      <div className="bg-white rounded-2xl border border-border-light overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-light bg-bg-lavender">
                <th className="text-left px-4 py-3 font-medium text-text-dark w-[120px]">Code</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Customer</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Branch</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Service</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Therapist</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Date/Time</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Status</th>
              </tr>
            </thead>
            <tbody>
                {paged.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-12 text-text-muted">No bookings found</td></tr>
              ) : paged.map((b: any) => (
                <tr
                  key={b.id}
                  className={`border-b border-border-light hover:bg-purple-50/50 transition-colors ${b.status === 'PENDING' ? 'border-l-4 border-l-amber-400' : ''}`}
                >
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs font-medium text-primary-deep bg-purple-50 px-2 py-1 rounded">{b.bookingCode || '-'}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-text-dark">{b.user?.name}</div>
                    <div className="text-xs text-text-muted">{b.user?.email}</div>
                  </td>
                  <td className="px-4 py-3 text-text-muted">{b.branch?.name}</td>
                  <td className="px-4 py-3 text-text-dark">{b.service?.name}</td>
                  <td className="px-4 py-3 text-text-muted">{b.therapist?.name || '-'}</td>
                  <td className="px-4 py-3 text-text-dark whitespace-nowrap">
                    {new Date(b.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    <div className="text-xs text-text-muted">{b.timeStart} - {b.timeEnd}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="relative inline-block">
                      <select
                        value={b.status}
                        onChange={(e) => updateStatus(b.id, e.target.value)}
                        className={`appearance-none text-xs font-semibold px-3 py-1.5 pr-7 rounded-full border cursor-pointer ${statusColors[b.status] || 'bg-gray-100 text-gray-800 border-gray-300'}`}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s} className="bg-white text-text-dark">{s.charAt(0) + s.slice(1).toLowerCase()}</option>
                        ))}
                      </select>
                      <svg className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-current opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 text-sm text-text-muted gap-3">
          <span>Showing {from} to {to} of {filteredByCode.length} entries</span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-3 py-1 rounded-lg border border-border-light text-text-muted hover:bg-bg-lavender disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >Prev</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${p === page ? 'bg-primary-medium text-primary-deep' : 'text-text-muted hover:bg-bg-lavender'}`}
              >{p}</button>
            ))}
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="px-3 py-1 rounded-lg border border-border-light text-text-muted hover:bg-bg-lavender disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
