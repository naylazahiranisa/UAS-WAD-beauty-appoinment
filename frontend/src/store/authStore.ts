'use client';
import { create } from 'zustand';
import { api } from '@/lib/api';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  phone?: string | null;
  avatarUrl?: string | null;
  locationPermissionGranted?: boolean | null;
  lastLatitude?: number | null;
  lastLongitude?: number | null;
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  loadProfile: () => Promise<void>;
  setUser: (user: User, token: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
  loading: false,

  login: async (email, password) => {
    const res = await api.auth.login({ email, password });
    localStorage.setItem('token', res.token);
    set({ user: res.user, token: res.token });
  },

  register: async (name, email, password) => {
    const res = await api.auth.register({ name, email, password });
    localStorage.setItem('token', res.token);
    set({ user: res.user, token: res.token });
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null });
  },

  loadProfile: async () => {
    try {
      set({ loading: true });
      const user = await api.auth.profile();
      set({ user, loading: false });
    } catch {
      localStorage.removeItem('token');
      set({ user: null, token: null, loading: false });
    }
  },

  setUser: (user, token) => {
    set({ user, token });
  },
}));
