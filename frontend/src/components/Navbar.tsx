'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const links: { href: string; label: string; protected?: boolean }[] = [
    { href: '/', label: 'Home' },
    { href: '/find-nearby', label: 'Find Nearby' },
    { href: '/services', label: 'Services' },
    { href: '/my-bookings', label: 'My Bookings', protected: true },
  ];

  if (pathname.startsWith('/admin')) return null;

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-border-light">
      <div className="max-w-[1280px] mx-auto px-10 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-[#bc95c4]">Beauty Appointment</Link>
        <div className="flex items-center gap-6 absolute left-1/2 -translate-x-1/2">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={(e) => {
                if (l.protected && !user) {
                  e.preventDefault();
                  window.location.href = '/login';
                }
              }}
              className={`text-sm font-medium ${pathname === l.href ? 'text-[#bc95c4] border-b-2 border-primary-deep' : 'text-text-muted hover:text-text-dark'}`}
            >
              {l.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link href="/profile" className="text-sm text-[#bc95c4] font-medium">{user.name}</Link>
              <button onClick={logout} className="text-sm text-error">Logout</button>
            </>
          ) : (
            <Link href="/login" className="text-sm text-[#bc95c4] font-medium">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
