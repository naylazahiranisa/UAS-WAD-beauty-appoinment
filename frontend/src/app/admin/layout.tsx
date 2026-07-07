'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/lib/api';
import AdminSidebar from '@/components/AdminSidebar';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, token, loadProfile } = useAuthStore();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (pathname === '/admin/login') { setChecked(true); return; }
    const t = token || localStorage.getItem('token');
    if (!t) {
      setChecked(false);
      router.replace('/admin/login');
      return;
    }
    if (!user) {
      loadProfile().then(() => setChecked(true)).catch(() => {
        localStorage.removeItem('token');
        router.replace('/admin/login');
      });
    } else if (user.role !== 'ADMIN') {
      router.replace('/admin/login');
    } else {
      setChecked(true);
    }
  }, [pathname, token, user]);

  if (pathname === '/admin/login') return <>{children}</>;
  if (!checked) return <div className="min-h-screen bg-bg-light flex items-center justify-center text-text-muted">Loading...</div>;
  if (!user || user.role !== 'ADMIN') return null;

  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <div className="ml-[250px] flex-1 bg-bg-light p-8">
        {children}
      </div>
    </div>
  );
}
