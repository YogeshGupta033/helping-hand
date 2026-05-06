'use client';

import { useSession } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/admin',                 emoji: '📊', label: 'Dashboard'     },
  { href: '/admin/users',           emoji: '👥', label: 'Users'         },
  { href: '/admin/requests',        emoji: '🆘', label: 'Help Requests' },
  { href: '/admin/donations',       emoji: '💰', label: 'Donations'     },
  { href: '/admin/posts',           emoji: '📝', label: 'Posts'         },
  { href: '/admin/events',          emoji: '🎉', label: 'Events'        },
  { href: '/admin/item-donations',  emoji: '📦', label: 'Item Donations'},
  { href: '/admin/ngos',            emoji: '🏢', label: 'NGO Approvals' },
  { href: '/admin/settings',        emoji: '⚙️', label: 'Settings'      },
];

export default function AdminLayout({ children }) {
  const { data: session, status } = useSession();
  const router   = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === 'loading') return;
    if (!session) {
      router.push('/admin/login');
      return;
    }
    if (session.user.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [session, status]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center text-2xl animate-pulse">
            🛡️
          </div>
          <p className="text-gray-500 text-sm">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  if (!session || session.user.role !== 'admin') return null;

  const isActive = (href) => {
    if (href === '/admin') return pathname === '/admin';
    return pathname.startsWith(href);
  };

  const initials = (name = '') =>
    name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'A';

  return (
    <div className="min-h-screen bg-gray-950 flex">

      {/* ═══ SIDEBAR ════════════════════════════ */}
      <aside className="fixed left-0 top-0 bottom-0 w-60 bg-gray-900 border-r border-gray-800 flex flex-col z-50">

        {/* Logo */}
        <div className="h-16 flex items-center gap-3 px-4 border-b border-gray-800 flex-shrink-0">
          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white font-bold shadow-sm">
            🛡️
          </div>
          <div>
            <p className="text-white font-bold text-sm">Admin Panel</p>
            <p className="text-gray-500 text-xs">Helping Hand</p>
          </div>
        </div>

        {/* Admin User Card */}
        <div className="p-3 border-b border-gray-800 flex-shrink-0">
          <div className="flex items-center gap-3 bg-gray-800 rounded-xl p-3">
            <div className="w-9 h-9 rounded-lg bg-orange-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {initials(session.user?.name)}
            </div>
            <div className="min-w-0">
              <p className="text-gray-100 text-sm font-semibold truncate">
                {session.user?.name}
              </p>
              <p className="text-orange-400 text-xs flex items-center gap-1">
                <span>🛡️</span> Super Admin
              </p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          <p className="text-gray-600 text-xs font-semibold uppercase tracking-wider px-3 py-2">
            Management
          </p>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive(item.href)
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-gray-100'
              )}
            >
              <span className="w-5 text-center">{item.emoji}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Bottom Links */}
        <div className="p-3 border-t border-gray-800 space-y-0.5 flex-shrink-0">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:bg-gray-800 hover:text-gray-100 transition-colors"
          >
            <span className="w-5 text-center">🏠</span>
            <span>Back to App</span>
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: '/admin/login' })}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors cursor-pointer"
          >
            <span className="w-5 text-center">🚪</span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ═══ MAIN AREA ═══════════════════════════ */}
      <div className="flex-1 ml-60 flex flex-col">

        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-6">
          <div>
            <h1 className="text-white font-semibold text-sm">
              {navItems.find(n => n.href === pathname)?.label ||
               navItems.find(n => pathname.startsWith(n.href) && n.href !== '/admin')?.label ||
               'Dashboard'}
            </h1>
            <p className="text-gray-500 text-xs mt-0.5">
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
              })}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-full">
              <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
              <span className="text-green-400 text-xs font-medium">Live</span>
            </div>
            <div className="px-3 py-1.5 bg-orange-500/10 border border-orange-500/20 rounded-full">
              <span className="text-orange-400 text-xs font-bold">🛡️ ADMIN</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}