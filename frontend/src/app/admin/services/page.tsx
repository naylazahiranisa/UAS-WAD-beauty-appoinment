'use client';
import { useEffect, useState, useCallback } from 'react';
import { api } from '@/lib/api';
import Modal from '@/components/Modal';
import { formatPrice } from '@/lib/format';

const CATEGORIES = ['Facial', 'Massage', 'Nails', 'Hair'];
const IMAGE_PLACEHOLDER = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#bc95c4" stroke-width="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>');

const emptyForm = { name: '', category: 'Facial', description: '', price: 0, durationMins: 60, imageUrl: '', branchId: null as number | null };

export default function AdminServices() {
  const [services, setServices] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<any>(emptyForm);
  const [confirmDelete, setConfirmDelete] = useState<any>(null);
  const [allBranch, setAllBranch] = useState(true);

  const load = useCallback(() => {
    api.admin.services().then(setServices).catch(() => {});
    api.admin.branches().then(setBranches).catch(() => {});
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm(emptyForm); setAllBranch(true); setShowForm(true); };
  const openEdit = (s: any) => {
    setForm({ ...s });
    setAllBranch(!s.branchId);
    setShowForm(true);
  };

  const handleBranchToggle = (branchId: number) => {
    setAllBranch(false);
    setForm((prev: any) => ({ ...prev, branchId: prev.branchId === branchId ? null : branchId }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.price === '' || form.durationMins === '') { alert('Price and duration are required.'); return; }
    if (!allBranch && !form.branchId) { alert('Please select a branch or choose "All Branches".'); return; }
    const payload = { ...form, price: parseFloat(form.price), durationMins: parseInt(form.durationMins) };
    delete payload.id; delete payload.branch;
    if (allBranch) payload.branchId = null;
    try {
      if (form.id) {
        const updated = await api.admin.updateService(form.id, payload);
        setServices((prev) => prev.map((s) => s.id === form.id ? updated : s));
      } else {
        const created = await api.admin.createService(payload);
        setServices((prev) => [...prev, created]);
      }
      setShowForm(false);
      setForm(emptyForm);
      setAllBranch(true);
    } catch (err: any) { alert(err.message); }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.admin.deleteService(id);
      setServices((prev) => prev.filter((s) => s.id !== id));
      setConfirmDelete(null);
    } catch (err: any) { alert(err.message); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-dark">Manage Services</h1>
          <p className="text-text-muted text-sm">Add, edit, and manage your beauty treatments.</p>
        </div>
        <button onClick={openAdd} className="bg-primary-medium text-primary-deep hover:bg-primary-deep hover:text-white px-6 py-2.5 rounded-full text-sm font-semibold transition-colors">+ Add Service</button>
      </div>

      <div className="bg-white rounded-2xl border border-border-light overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-light bg-bg-lavender">
                <th className="text-left px-4 py-3 font-medium text-text-dark">Photo</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Name</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Category</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Price</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Duration</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Branches</th>
                <th className="text-left px-4 py-3 font-medium text-text-dark">Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-text-muted">No services found</td></tr>
              ) : services.map((s: any) => (
                <tr key={s.id} className="border-b border-border-light hover:bg-purple-50/50 transition-colors">
                  <td className="px-4 py-3">
                    {s.imageUrl ? (
                      <img src={s.imageUrl} alt={s.name} className="w-10 h-10 rounded-lg object-cover" onError={(e) => { (e.target as HTMLImageElement).src = IMAGE_PLACEHOLDER; }} />
                    ) : (
                      <img src={IMAGE_PLACEHOLDER} alt="" className="w-10 h-10 rounded-lg" />
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-text-dark">{s.name}</div>
                    {s.description && <div className="text-xs text-text-muted truncate max-w-[180px]">{s.description}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex text-xs font-medium bg-bg-lavender text-text-dark px-2.5 py-1 rounded-full">{s.category}</span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-accent-gold">{formatPrice(s.price)}</td>
                  <td className="px-4 py-3 text-text-muted">{s.durationMins} min</td>
                  <td className="px-4 py-3 text-text-muted">{s.branch?.name || 'All Branches'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(s)} className="text-xs font-medium text-primary-deep hover:text-primary-deep bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-lg transition-colors">Edit</button>
                      <button onClick={() => setConfirmDelete(s)} className="text-xs font-medium text-error hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={showForm} wide footer={
        <button type="submit" form="service-form" className="w-full bg-primary-medium text-primary-deep hover:bg-primary-deep hover:text-white py-3 rounded-full font-semibold transition-colors">{form.id ? 'Update Service' : 'Create Service'}</button>
      } onClose={() => { setShowForm(false); setForm(emptyForm); setAllBranch(true); }}>
        <h3 className="text-lg font-bold text-text-dark mb-1">{form.id ? 'Edit Service' : 'Add Service'}</h3>
        <p className="text-sm text-text-muted mb-5">{form.id ? 'Update the service details below.' : 'Fill in the details for the new service.'}</p>
        <form id="service-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-text-dark mb-1">Service Name</label>
            <input className="w-full border border-border-light rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium" placeholder="e.g. Deep Hydration Facial" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-dark mb-1">Category</label>
            <select className="w-full border border-border-light rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium bg-white" value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => (<option key={c} value={c}>{c}</option>))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-text-dark mb-1">Description</label>
            <textarea className="w-full border border-border-light rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium min-h-[80px]" placeholder="Describe the treatment..." value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-xs font-medium text-text-dark mb-1">Price (IDR × 1.000)</label>
              <input className="w-full border border-border-light rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium" placeholder="e.g. 85" type="number" min="0" step="1" value={form.price ?? ''} onChange={(e) => setForm({ ...form, price: e.target.value === '' ? '' : parseFloat(e.target.value) || 0 })} required />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-medium text-text-dark mb-1">Duration (minutes)</label>
              <input className="w-full border border-border-light rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium" placeholder="e.g. 60" type="number" min="1" value={form.durationMins ?? ''} onChange={(e) => setForm({ ...form, durationMins: e.target.value === '' ? '' : parseInt(e.target.value) || 0 })} required />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-text-dark mb-1">Image URL <span className="text-text-muted font-normal">(optional)</span></label>
            <input className="w-full border border-border-light rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-medium" placeholder="https://..." value={form.imageUrl || ''} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-dark mb-2">Available at</label>
            <div className="space-y-2 max-h-[160px] overflow-y-auto border border-border-light rounded-xl p-3">
              <label className="flex items-center gap-2.5 cursor-pointer text-sm">
                <input type="checkbox" checked={allBranch} onChange={() => { setAllBranch((prev) => { const next = !prev; if (next) setForm((f: any) => ({ ...f, branchId: null })); return next; }); }} className="accent-primary-medium w-4 h-4" />
                <span className="text-text-dark font-medium">All Branches</span>
              </label>
              <div className="border-t border-border-light my-1"></div>
              {branches.map((b: any) => (
                <label key={b.id} className="flex items-center gap-2.5 cursor-pointer text-sm">
                  <input type="checkbox" checked={!allBranch && form.branchId === b.id} onChange={() => handleBranchToggle(b.id)} disabled={allBranch} className="accent-primary-medium w-4 h-4" />
                  <span className="text-text-muted">{b.name}</span>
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
          <h3 className="text-lg font-bold text-text-dark mb-2">Delete Service</h3>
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
