'use client';
import { useEffect, useState, useCallback } from 'react';
import { api } from '@/lib/api';
import Modal from '@/components/Modal';

const LEVELS = ['SENIOR', 'SPECIALIST', 'MASTER'] as const;
const SPECIALTIES = ['Facial', 'Massage', 'Nails', 'Hair'];

const emptyForm = { name: '', level: 'SENIOR', avatarUrl: '', branchId: null as number | null, specialties: [] as string[] };

export default function AdminTherapists() {
  const [therapists, setTherapists] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<any>(emptyForm);
  const [confirmDelete, setConfirmDelete] = useState<any>(null);

  const load = useCallback(() => {
    api.admin.therapists().then(setTherapists).catch(() => {});
    api.admin.branches().then(setBranches).catch(() => {});
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm(emptyForm); setShowForm(true); };
  const openEdit = (t: any) => { setForm({ ...t, specialties: parseSpecialties(t.specialties) }); setShowForm(true); };

  const handleSpecialtyToggle = (specialty: string) => {
    setForm((prev: any) => ({
      ...prev,
      specialties: prev.specialties.includes(specialty)
        ? prev.specialties.filter((s: string) => s !== specialty)
        : [...prev.specialties, specialty],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form };
    delete payload.id; delete payload.branch;
    try {
      if (form.id) {
        const updated = await api.admin.updateTherapist(form.id, payload);
        setTherapists((prev) => prev.map((t) => t.id === form.id ? updated : t));
      } else {
        const created = await api.admin.createTherapist(payload);
        setTherapists((prev) => [...prev, created]);
      }
      setShowForm(false);
      setForm(emptyForm);
    } catch (err: any) { alert(err.message); }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.admin.deleteTherapist(id);
      setTherapists((prev) => prev.filter((t) => t.id !== id));
      setConfirmDelete(null);
    } catch (err: any) { alert(err.message); }
  };

  const levelColor = (level: string) => {
    switch (level) {
      case 'MASTER': return 'bg-yellow-100 text-yellow-800';
      case 'SPECIALIST': return 'bg-purple-100 text-purple-800';
      default: return 'bg-blue-100 text-blue-700';
    }
  };

  const levelLabel = (level: string) => level.charAt(0) + level.slice(1).toLowerCase();

  const avatarFallback = (name: string) => name.charAt(0).toUpperCase();

  const AVATAR_PLACEHOLDER = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="18" fill="#bc95c4"/><text x="18" y="22" text-anchor="middle" font-size="16" font-weight="600" fill="#3B0A85" font-family="sans-serif">?</text></svg>');

const parseSpecialties = (s: any): string[] => {
  if (Array.isArray(s)) return s;
  if (typeof s === 'string') { try { return JSON.parse(s); } catch { return []; } }
  return [];
};

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-dark">Manage Therapists</h1>
          <p className="text-text-muted text-sm">Add, edit, and manage your beauty specialists.</p>
        </div>
        <button onClick={openAdd} className="bg-primary-medium text-primary-deep hover:bg-primary-deep hover:text-white px-6 py-2.5 rounded-full text-sm font-semibold transition-colors">+ Add Therapist</button>
      </div>

      <div className="bg-white rounded-2xl border border-border-light overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-light bg-bg-lavender">
                <th className="text-left px-4 py-3 font-medium text-text-dark">Photo</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Name</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Level</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Branch</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Specialties</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Actions</th>
              </tr>
            </thead>
            <tbody>
              {therapists.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-text-muted">No therapists found</td></tr>
              ) : therapists.map((t: any) => (
                <tr key={t.id} className="border-b border-border-light hover:bg-purple-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="w-9 h-9 rounded-full bg-primary-medium overflow-hidden flex items-center justify-center">
                      {t.avatarUrl ? (
                        <img src={t.avatarUrl} alt={t.name} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = AVATAR_PLACEHOLDER; }} />
                      ) : (
                        <span className="text-sm font-semibold text-primary-deep">{avatarFallback(t.name)}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-text-dark">{t.name}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex text-xs font-medium px-2.5 py-1 rounded-full ${levelColor(t.level)}`}>{levelLabel(t.level)}</span>
                  </td>
                  <td className="px-4 py-3 text-text-muted">{t.branch?.name || '-'}</td>
                  <td className="px-4 py-3 text-text-muted max-w-[160px] truncate">{parseSpecialties(t.specialties).join(', ') || '-'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(t)} className="text-xs font-medium text-primary-deep hover:text-primary-deep bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-lg transition-colors">Edit</button>
                      <button onClick={() => setConfirmDelete(t)} className="text-xs font-medium text-error hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={showForm} wide footer={
        <button type="submit" form="therapist-form" className="w-full bg-primary-medium text-primary-deep hover:bg-primary-deep hover:text-white py-3 rounded-full font-semibold transition-colors">{form.id ? 'Update Therapist' : 'Create Therapist'}</button>
      } onClose={() => { setShowForm(false); setForm(emptyForm); }}>
        <h3 className="text-lg font-bold text-text-dark mb-1">{form.id ? 'Edit Therapist' : 'Add Therapist'}</h3>
        <p className="text-sm text-text-muted mb-5">{form.id ? 'Update the therapist details below.' : 'Fill in the details for the new therapist.'}</p>
        <form id="therapist-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-text-dark mb-1">Name</label>
            <input className="w-full border border-border-light rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium" placeholder="e.g. Sarah Johnson" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-dark mb-1">Level</label>
            <select className="w-full border border-border-light rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium bg-white" value={form.level || 'SENIOR'} onChange={(e) => setForm({ ...form, level: e.target.value })}>
              {LEVELS.map((l) => (<option key={l} value={l}>{levelLabel(l)}</option>))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-text-dark mb-1">Photo URL <span className="text-text-muted font-normal">(optional)</span></label>
            <input className="w-full border border-border-light rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium" placeholder="https://..." value={form.avatarUrl || ''} onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-dark mb-1">Branch</label>
            <select className="w-full border border-border-light rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium bg-white" value={form.branchId ?? ''} onChange={(e) => setForm({ ...form, branchId: e.target.value ? parseInt(e.target.value) : null })} required>
              <option value="">Select a branch</option>
              {branches.map((b: any) => (<option key={b.id} value={b.id}>{b.name}</option>))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-text-dark mb-1">Specialties</label>
            <div className="space-y-2 border border-border-light rounded-xl p-3">
              {SPECIALTIES.map((s) => (
                <label key={s} className="flex items-center gap-2.5 cursor-pointer text-sm">
                  <input type="checkbox" checked={form.specialties?.includes(s) || false} onChange={() => handleSpecialtyToggle(s)} className="accent-primary-medium w-4 h-4" />
                  <span className="text-text-muted">{s}</span>
                </label>
              ))}
            </div>
          </div>
        </form>
      </Modal>

      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)}>
        <div className="text-center">
          <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-error" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </div>
          <h3 className="text-lg font-bold text-text-dark mb-2">Delete Therapist</h3>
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
