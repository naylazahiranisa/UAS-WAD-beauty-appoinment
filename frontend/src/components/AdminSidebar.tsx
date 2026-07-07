'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

const menuItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/admin/branches', label: 'Branches', icon: '🏪' },
  { href: '/admin/services', label: 'Services', icon: '💆' },
  { href: '/admin/therapists', label: 'Therapists', icon: '👤' },
  { href: '/admin/bookings', label: 'Bookings', icon: '📅' },
  { href: '/admin/customers', label: 'Customers', icon: '👥' },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuthStore();
  return (
    <aside className="fixed left-0 top-0 w-[250px] h-screen bg-white border-r border-border-light flex flex-col">
      <div className="p-6 border-b border-border-light">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-medium flex items-center justify-center text-primary-deep font-bold">A</div>
          <div>
            <div className="font-bold text-sm text-text-dark">Admin Panel</div>
            <div className="text-xs text-text-muted">Management Suite</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${
                active ? 'bg-primary-medium text-primary-deep' : 'text-text-muted hover:bg-bg-lavender'
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-border-light space-y-2">
        <Link href="/" className="block text-sm text-text-muted hover:text-text-dark px-4 py-2">← Back to Site</Link>
        <button onClick={() => { logout(); router.push('/admin/login'); }} className="w-full text-left text-sm text-error px-4 py-2">Logout</button>
      </div>
    </aside>
  );
}
