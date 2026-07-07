'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export default function AdminLoginPage() {
  const router = useRouter();
  const { setUser } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.admin.login({ email, password });
      localStorage.setItem('token', res.token);
      setUser(res.user, res.token);
      router.push('/admin/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-lavender flex items-center justify-center">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 mx-4">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-primary-medium flex items-center justify-center text-primary-deep font-bold text-2xl mx-auto mb-4">A</div>
          <h1 className="text-2xl font-bold text-text-dark">Admin Login</h1>
          <p className="text-text-muted text-sm mt-1">Sign in to manage your beauty business</p>
        </div>
        {error && (
          <div className="bg-red-50 text-red-700 text-sm rounded-lg px-4 py-3 mb-6">{error}</div>
        )}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-text-dark mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@beautyappointment.com"
              required
              className="w-full px-4 py-2.5 rounded-xl border border-border-light bg-white text-text-dark placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary-medium"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-dark mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full px-4 py-2.5 rounded-xl border border-border-light bg-white text-text-dark placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary-medium"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-medium text-primary-deep hover:bg-primary-deep hover:text-white font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
