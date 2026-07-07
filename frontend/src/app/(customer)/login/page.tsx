'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export default function Login() {
  const router = useRouter();
  const { login, register } = useAuthStore();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
      router.push('/');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-[400px] mx-auto px-10 py-16">
      <div className="bg-white rounded-2xl border border-border-light p-8">
        <h1 className="text-2xl font-bold text-text-dark text-center mb-6">{isRegister ? 'Create Account' : 'Login'}</h1>
        {error && <div className="bg-red-50 text-error text-sm p-3 rounded-lg mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <input
              type="text"
              placeholder="Name"
              className="w-full border border-border-light rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-medium"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}
          <input
            type="email"
            placeholder="Email"
            className="w-full border border-border-light rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-medium"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            className="w-full border border-border-light rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-medium"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" className="w-full bg-primary-medium text-primary-deep py-3 rounded-full font-medium">
            {isRegister ? 'Register' : 'Login'}
          </button>
        </form>
        <p className="text-sm text-text-muted text-center mt-4">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button onClick={() => setIsRegister(!isRegister)} className="text-[#bc95c4] font-medium">
            {isRegister ? 'Login' : 'Register'}
          </button>
        </p>
      </div>
    </div>
  );
}
