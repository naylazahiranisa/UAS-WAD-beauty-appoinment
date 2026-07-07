'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { api } from '@/lib/api';
import Modal from '@/components/Modal';

const LocationPicker = dynamic(() => import('@/components/LocationPicker'), { ssr: false });

function isBranchOpen(openTime: string, closeTime: string): boolean {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const [openH, openM] = openTime.split(':').map(Number);
  const [closeH, closeM] = closeTime.split(':').map(Number);
  const openMinutes = openH * 60 + openM;
  const closeMinutes = closeH * 60 + closeM;
  return currentMinutes >= openMinutes && currentMinutes <= closeMinutes;
}

const emptyForm = { name: '', address: '', city: '', phone: '', lat: 0, lng: 0, openTime: '09:00', closeTime: '21:00', imageUrl: '' };

export default function AdminBranches() {
  const [branches, setBranches] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<any>(emptyForm);
  const [confirmDelete, setConfirmDelete] = useState<any>(null);

  useEffect(() => { api.admin.branches().then(setBranches).catch(() => {}); }, []);

  const openAdd = () => { setForm(emptyForm); setShowForm(true); };
  const openEdit = (b: any) => { setForm({ ...b }); setShowForm(true); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form };
    delete payload.id; delete payload._count;
    try {
      if (form.id) {
        const updated = await api.admin.updateBranch(form.id, payload);
        setBranches((prev) => prev.map((b) => b.id === form.id ? updated : b));
      } else {
        const created = await api.admin.createBranch(payload);
        setBranches((prev) => [...prev, created]);
      }
      setShowForm(false);
      setForm(emptyForm);
    } catch (err: any) { alert(err.message); }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.admin.deleteBranch(id);
      setBranches((prev) => prev.filter((b) => b.id !== id));
      setConfirmDelete(null);
    } catch (err: any) { alert(err.message); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-dark">Manage Branches</h1>
          <p className="text-text-muted text-sm">Add, edit, and manage your salon locations.</p>
        </div>
        <button onClick={openAdd} className="bg-primary-medium text-primary-deep hover:bg-primary-deep hover:text-white px-6 py-2.5 rounded-full text-sm font-semibold transition-colors">+ Add Branch</button>
      </div>

      <div className="bg-white rounded-2xl border border-border-light overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-light bg-bg-lavender">
                <th className="text-left px-4 py-3 font-medium text-text-dark">Name</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Address</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">City</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Hours</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Services</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Status</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Actions</th>
              </tr>
            </thead>
            <tbody>
              {branches.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-text-muted">No branches found</td></tr>
              ) : branches.map((b: any) => {
                const open = isBranchOpen(b.openTime, b.closeTime);
                const serviceCount = b._count?.services ?? 0;
                return (
                  <tr key={b.id} className="border-b border-border-light hover:bg-purple-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-text-dark">{b.name}</div>
                      <div className="text-xs text-text-muted">{b.phone}</div>
                    </td>
                    <td className="px-4 py-3 text-text-muted max-w-[200px] truncate">{b.address}</td>
                    <td className="px-4 py-3 text-text-muted">{b.city || '-'}</td>
                    <td className="px-4 py-3 text-text-dark whitespace-nowrap">{b.openTime} - {b.closeTime}</td>
                    <td className="px-4 py-3 text-text-dark">{serviceCount}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full ${
                        open ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${open ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                        {open ? 'Open' : 'Closed'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(b)} className="text-xs font-medium text-primary-deep hover:text-primary-deep bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-lg transition-colors">Edit</button>
                        <button onClick={() => setConfirmDelete(b)} className="text-xs font-medium text-error hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors">Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={showForm} wide footer={
        <button type="submit" form="branch-form" className="w-full bg-primary-medium text-primary-deep hover:bg-primary-deep hover:text-white py-3 rounded-full font-semibold transition-colors">{form.id ? 'Update Branch' : 'Create Branch'}</button>
      } onClose={() => { setShowForm(false); setForm(emptyForm); }}>
        <h3 className="text-lg font-bold text-text-dark mb-1">{form.id ? 'Edit Branch' : 'Add Branch'}</h3>
        <p className="text-sm text-text-muted mb-5">{form.id ? 'Update the branch details below.' : 'Fill in the details for the new branch.'}</p>
        <form id="branch-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-text-dark mb-1">Branch Name</label>
            <input className="w-full border border-border-light rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium" placeholder="e.g. Aura Salon - Downtown" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-dark mb-1">Full Address</label>
            <input className="w-full border border-border-light rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium" placeholder="Jl. Sudirman No. 123" value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-xs font-medium text-text-dark mb-1">City</label>
              <input className="w-full border border-border-light rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium" placeholder="e.g. Jakarta" value={form.city || ''} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-medium text-text-dark mb-1">Phone</label>
              <input className="w-full border border-border-light rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium" placeholder="021-12345678" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-text-dark mb-1">Location <span className="text-text-muted font-normal">(click map or enter coordinates)</span></label>
            <LocationPicker
              lat={form.lat ?? 0}
              lng={form.lng ?? 0}
              onChange={(lat, lng) => setForm((prev: any) => ({ ...prev, lat, lng }))}
            />
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-xs font-medium text-text-dark mb-1">Open Time</label>
              <input className="w-full border border-border-light rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium" placeholder="09:00" value={form.openTime || ''} onChange={(e) => setForm({ ...form, openTime: e.target.value })} required />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-medium text-text-dark mb-1">Close Time</label>
              <input className="w-full border border-border-light rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium" placeholder="21:00" value={form.closeTime || ''} onChange={(e) => setForm({ ...form, closeTime: e.target.value })} required />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-text-dark mb-1">Image URL <span className="text-text-muted font-normal">(optional)</span></label>
            <input className="w-full border border-border-light rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium" placeholder="https://..." value={form.imageUrl || ''} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
          </div>
        </form>
      </Modal>

      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)}>
        <div className="text-center">
          <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-error" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </div>
          <h3 className="text-lg font-bold text-text-dark mb-2">Delete Branch</h3>
          <p className="text-sm text-text-muted mb-6">Are you sure you want to delete <strong>{confirmDelete?.name}</strong>? This action cannot be undone.</p>
          <div className="flex gap-3">
            <button onClick={() => setConfirmDelete(null)} className="flex-1 border border-border-light text-text-dark py-2.5 rounded-xl text-sm font-medium hover:bg-bg-lavender transition-colors">Cancel</button>
            <button onClick={() => handleDelete(confirmDelete.id)} className="flex-1 bg-error hover:bg-red-700 text-white py-2.5 rounded-xl text-sm font-medium transition-colors">Delete</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
