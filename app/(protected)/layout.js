'use client';

import { useSession } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import { cn } from '@/lib/utils';

const menuItems = [
  { href: '/dashboard',     emoji: '🏠', label: 'Home Feed'     },
  { href: '/help-requests', emoji: '🆘', label: 'Help Requests' },
  { href: '/my-requests',   emoji: '📋', label: 'My Requests'   },
  { href: '/donate',        emoji: '💝', label: 'Donate'        },
  { href: '/my-donations',  emoji: '📊', label: 'My Donations'  },
  { href: '/events',        emoji: '🎉', label: 'Events'        },
  { href: '/my-events',     emoji: '🗓️', label: 'My Events'     },
  { href: '/ngos',          emoji: '🏢', label: 'NGOs'          },
  { href: '/item-donation', emoji: '📦', label: 'Item Donation' },
  { href: '/profile',       emoji: '👤', label: 'Profile'       },
];

export default function MainLayout({ children }) {
  const { data: session, status } = useSession();
  const router   = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (status === 'loading') return;
    if (!session) router.push('/login');
  }, [session, status]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center text-2xl animate-bounce">
            🤝
          </div>
          <p className="text-gray-500 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session) return null;

  const initials = (name = '') =>
    name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  const isActive = (href) => {
    if (href === '/dashboard') return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ═══ FIXED HEADER ═══════════════════════ */}
      <header className="fixed inset-x-0 top-0 z-40 h-16 bg-white border-b border-gray-200">
        <div className="flex h-full items-center justify-between px-4 max-w-screen-2xl mx-auto">

          {/* Left: Logo */}
          <div className="flex items-center gap-3">
            <button
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 lg:hidden cursor-pointer"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white font-bold shadow-sm">
                🤝
              </div>
              <span className="font-bold text-gray-900 hidden sm:block">
                Helping Hand
              </span>
            </Link>
          </div>

          {/* Center: Search */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search..."
                className="w-full pl-10 pr-4 py-2 text-sm bg-gray-100 rounded-full border border-transparent focus:outline-none focus:bg-white focus:border-orange-300 focus:ring-2 focus:ring-orange-100 transition-all"
              />
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">

            {/* Notifications */}
            <button className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-orange-500 rounded-full" />
            </button>

            {/* Admin Badge */}
            {session.user.role === 'admin' && (
              <Link
                href="/admin"
                className="hidden sm:flex items-center gap-1 px-3 py-1.5 bg-orange-500 text-white rounded-lg text-xs font-bold hover:bg-orange-600 transition-colors shadow-sm"
              >
                🛡️ Admin
              </Link>
            )}

            {/* User Menu */}
            <Link
              href="/profile"
              className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="w-7 h-7 rounded-lg bg-orange-500 flex items-center justify-center text-white text-xs font-bold overflow-hidden">
                {session.user?.avatar
                  ? <img src={session.user.avatar} alt="" className="w-full h-full object-cover" />
                  : initials(session.user?.name)
                }
              </div>
              <span className="hidden sm:block text-sm font-medium text-gray-700">
                {session.user?.name?.split(' ')[0]}
              </span>
            </Link>

            {/* Sign Out */}
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="p-2 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* ═══ BODY ═══════════════════════════════ */}
      <div className="pt-16 flex min-h-screen">

        {/* ═══ LEFT SIDEBAR ═══════════════════════ */}
        {/* Desktop */}
        <aside className="hidden lg:flex flex-col w-56 fixed left-0 top-16 bottom-0 bg-white border-r border-gray-200 z-30 overflow-y-auto">
          <div className="flex flex-col h-full p-3">

            {/* User Card */}
            <div className="mb-3 p-3 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl text-white">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center font-bold text-sm flex-shrink-0 overflow-hidden">
                  {session.user?.avatar
                    ? <img src={session.user.avatar} alt="" className="w-full h-full object-cover" />
                    : initials(session.user?.name)
                  }
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">{session.user?.name}</p>
                  <p className="text-orange-100 text-xs capitalize">{session.user?.role}</p>
                </div>
              </div>
            </div>

            {/* Nav Links */}
            <nav className="flex-1 space-y-0.5">
              {menuItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive(item.href)
                      ? 'bg-orange-500 text-white'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  )}
                >
                  <span className="w-5 text-center">{item.emoji}</span>
                  <span>{item.label}</span>
                </Link>
              ))}

              {session.user?.role === 'admin' && (
                <>
                  <div className="my-2 border-t border-gray-100" />
                  <Link
                    href="/admin"
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium bg-orange-50 text-orange-600 hover:bg-orange-500 hover:text-white transition-colors border border-orange-200"
                  >
                    <span className="w-5 text-center">🛡️</span>
                    <span>Admin Panel</span>
                  </Link>
                </>
              )}
            </nav>

            {/* Sign Out */}
            <div className="pt-3 mt-3 border-t border-gray-100">
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <span className="w-5 text-center">🚪</span>
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-50">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="absolute left-0 top-0 bottom-0 w-64 bg-white shadow-2xl flex flex-col overflow-y-auto">

              {/* Header */}
              <div className="h-16 flex items-center justify-between px-4 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white font-bold">
                    🤝
                  </div>
                  <span className="font-bold text-gray-900">Helping Hand</span>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="flex-1 p-3 overflow-y-auto">
                {/* User Card */}
                <div className="mb-3 p-3 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl text-white">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center font-bold">
                      {initials(session.user?.name)}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{session.user?.name}</p>
                      <p className="text-orange-100 text-xs capitalize">{session.user?.role}</p>
                    </div>
                  </div>
                </div>

                {/* Nav */}
                <nav className="space-y-0.5">
                  {menuItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                        isActive(item.href)
                          ? 'bg-orange-500 text-white'
                          : 'text-gray-600 hover:bg-gray-100'
                      )}
                    >
                      <span>{item.emoji}</span>
                      <span>{item.label}</span>
                    </Link>
                  ))}
                </nav>
              </div>

              <div className="p-3 border-t border-gray-100">
                <button
                  onClick={() => signOut({ callbackUrl: '/login' })}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <span>🚪</span>
                  <span>Sign Out</span>
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* ═══ MAIN CONTENT ═══════════════════════ */}
        <div className="flex-1 lg:ml-56">
          <div className="max-w-5xl mx-auto px-4 py-6">
            {children}
          </div>
        </div>
      </div>

      {/* ═══ MOBILE BOTTOM NAV ══════════════════ */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-gray-200">
        <div className="flex h-16">
          {[
            { href: '/dashboard',     emoji: '🏠', label: 'Home'    },
            { href: '/help-requests', emoji: '🆘', label: 'Help'    },
            { href: '/donate',        emoji: '💝', label: 'Donate'  },
            { href: '/events',        emoji: '🎉', label: 'Events'  },
            { href: '/profile',       emoji: '👤', label: 'Profile' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex-1 flex flex-col items-center justify-center gap-0.5 text-xs font-medium transition-colors',
                isActive(item.href)
                  ? 'text-orange-500'
                  : 'text-gray-400'
              )}
            >
              <span className="text-xl">{item.emoji}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}