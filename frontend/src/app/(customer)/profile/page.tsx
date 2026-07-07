'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/lib/api';

export default function Profile() {
  const router = useRouter();
  const { user, token, logout, loadProfile, setUser } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!token) { router.push('/login'); return; }
    if (!user) loadProfile();
  }, [token, user, loadProfile, router]);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const startEditing = () => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
    }
    setErrors({});
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditing(false);
    setErrors({});
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Name tidak boleh kosong';
    if (!email.trim()) errs.email = 'Email tidak boleh kosong';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = 'Format email tidak valid';
    if (phone.trim() && !/^[\d\s\+\-\(\)]+$/.test(phone.trim())) errs.phone = 'Format nomor telepon tidak valid';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const updated = await api.auth.updateProfile({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
      });
      setUser(updated, token!);
      setEditing(false);
      setToast('Profile berhasil diperbarui');
    } catch (err: any) {
      setErrors({ form: err.message || 'Gagal menyimpan profile' });
    } finally {
      setSaving(false);
    }
  };

  if (!user) return <div className="p-10 text-center">Loading...</div>;

  return (
    <div className="max-w-[600px] mx-auto px-10 py-16 relative">
      {toast && (
        <div className="fixed top-6 right-6 bg-[#059669] text-white px-5 py-3 rounded-xl shadow-lg text-sm font-medium z-50">
          {toast}
        </div>
      )}

      {!editing ? (
        <div className="bg-white rounded-2xl border border-border-light p-8 text-center">
          <div className="w-20 h-20 rounded-full bg-primary-medium mx-auto flex items-center justify-center text-3xl">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.name} className="w-full h-full rounded-full object-cover" />
            ) : (
              <span>👤</span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-text-dark mt-4">{user.name}</h1>
          <p className="text-text-muted">{user.email}</p>
          <div className="border-t border-border-light my-6" />
          <div className="text-left space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-text-muted">Role</span>
              <span className="font-medium">{user.role}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-muted">Phone</span>
              <span className="font-medium">{user.phone || '-'}</span>
            </div>
          </div>
          <button
            onClick={startEditing}
            className="mt-6 w-full bg-[#4B1D95] text-white py-3 rounded-full font-medium hover:bg-[#3B0A85] transition-colors"
          >
            Edit Profile
          </button>
          <button onClick={logout} className="mt-3 w-full bg-error text-white py-3 rounded-full font-medium">
            Logout
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-border-light p-8">
          <h2 className="text-xl font-bold text-text-dark mb-6">Edit Profile</h2>

          {errors.form && (
            <div className="bg-red-50 text-[#DC2626] text-sm p-3 rounded-lg mb-4">{errors.form}</div>
          )}

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-text-dark mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full border ${errors.name ? 'border-[#DC2626]' : 'border-border-light'} rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-medium`}
              />
              {errors.name && <p className="text-[#DC2626] text-xs mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-text-dark mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full border ${errors.email ? 'border-[#DC2626]' : 'border-border-light'} rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-medium`}
              />
              {errors.email && <p className="text-[#DC2626] text-xs mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-text-dark mb-1">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+62 812-3456-7890"
                className={`w-full border ${errors.phone ? 'border-[#DC2626]' : 'border-border-light'} rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-medium`}
              />
              {errors.phone && <p className="text-[#DC2626] text-xs mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-text-dark mb-1">Role</label>
              <input
                type="text"
                value={user.role}
                disabled
                className="w-full border border-border-light rounded-xl px-4 py-3 text-sm bg-gray-50 text-text-muted cursor-not-allowed"
              />
            </div>
          </div>

          <div className="flex gap-3 mt-8">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 bg-[#4B1D95] text-white py-3 rounded-full font-medium hover:bg-[#3B0A85] transition-colors disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Save Changes'}
            </button>
            <button
              onClick={cancelEditing}
              disabled={saving}
              className="flex-1 border border-[#4B1D95] text-[#4B1D95] py-3 rounded-full font-medium hover:bg-purple-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
