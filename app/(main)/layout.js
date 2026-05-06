'use client';

import { useSession } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import { cn } from '@/lib/utils';

const menuItems = [
  { href: '/dashboard',      emoji: '🏠', label: 'Home Feed'     },
  { href: '/help-requests',  emoji: '🆘', label: 'Help Requests' },
  { href: '/my-requests',    emoji: '📋', label: 'My Requests'   },
  { href: '/donate',         emoji: '💰', label: 'Donate'        },
  { href: '/my-donations',   emoji: '📊', label: 'My Donations'  },
  { href: '/events',         emoji: '🎉', label: 'Events'        },
  { href: '/my-events',      emoji: '🗓️', label: 'My Events'     },
  { href: '/ngos',           emoji: '🏢', label: 'NGOs'          },
  { href: '/item-donation',  emoji: '📦', label: 'Item Donation' },
  { href: '/profile',        emoji: '👤', label: 'My Profile'    },
];

export default function MainLayout({ children }) {
  const { data: session, status } = useSession();
  const router   = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (status === 'loading') return;
    if (!session) router.push('/login');
  }, [session, status]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 animate-pulse shadow-lg">
            🤝
          </div>
          <p className="text-gray-500 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session) return null;

  const initials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="min-h-screen bg-gray-100 pb-16 md:pb-0">

      {/* ── Fixed Top Header ────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-white border-b border-gray-200 shadow-sm">
        <div className="h-full max-w-7xl mx-auto px-4 flex items-center justify-between gap-4">

          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-9 h-9 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center text-lg shadow-md">
              🤝
            </div>
            <span className="font-bold text-gray-800 hidden sm:block">Helping Hand</span>
          </Link>

          {/* Search Bar */}
          <div className="flex-1 max-w-sm hidden md:block">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
              <input
                type="text"
                placeholder="Search..."
                className="w-full pl-9 pr-4 py-2 bg-gray-100 rounded-full text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:bg-white border border-transparent focus:border-orange-200 transition-all"
              />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 flex-shrink-0">

            <button className="relative w-9 h-9 rounded-xl bg-gray-100 hover:bg-orange-50 flex items-center justify-center text-gray-500 hover:text-orange-500 transition-colors cursor-pointer">
              🔔
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-orange-500 rounded-full border border-white" />
            </button>

            {session.user.role === 'admin' && (
              <Link href="/admin" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-orange-500 text-white rounded-xl text-xs font-bold hover:bg-orange-600 transition-colors shadow-sm">
                🛡️ Admin
              </Link>
            )}

            <Link href="/profile" className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-gray-100 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white text-xs font-bold overflow-hidden shadow-sm">
                {session.user?.avatar
                  ? <img src={session.user.avatar} alt="" className="w-full h-full object-cover" />
                  : initials(session.user?.name)
                }
              </div>
              <span className="text-sm font-semibold text-gray-700 hidden sm:block">
                {session.user?.name?.split(' ')[0]}
              </span>
            </Link>

            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              title="Sign Out"
              className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-red-50 flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
            >
              🚪
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center text-gray-600 md:hidden cursor-pointer"
            >
              {mobileOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>
      </header>

      {/* ── Page Body ───────────────────────── */}
      <div className="pt-16">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex gap-6">

            {/* ── Left Sidebar ────────────────── */}
            <aside className="w-56 flex-shrink-0 hidden md:block">
              <div className="sticky top-20">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

                  {/* User Card */}
                  <div className="p-4 bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-bold overflow-hidden border-2 border-white/30">
                        {session.user?.avatar
                          ? <img src={session.user.avatar} alt="" className="w-full h-full object-cover" />
                          : <span className="text-sm">{initials(session.user?.name)}</span>
                        }
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm truncate">{session.user?.name}</p>
                        <p className="text-orange-100 text-xs capitalize">{session.user?.role}</p>
                      </div>
                    </div>
                  </div>

                  {/* Nav */}
                  <nav className="p-2">
                    {menuItems.map((item) => {
                      const active = pathname === item.href ||
                        (item.href !== '/dashboard' && pathname.startsWith(item.href));
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={cn(
                            'flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all mb-0.5',
                            active
                              ? 'bg-orange-500 text-white shadow-sm'
                              : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'
                          )}
                        >
                          <span>{item.emoji}</span>
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}

                    {session.user?.role === 'admin' && (
                      <>
                        <div className="my-2 border-t border-gray-100" />
                        <Link
                          href="/admin"
                          className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium bg-orange-500/10 text-orange-600 hover:bg-orange-500 hover:text-white border border-orange-200 transition-all"
                        >
                          <span>🛡️</span>
                          <span>Admin Panel</span>
                        </Link>
                      </>
                    )}
                  </nav>

                  <div className="px-2 pb-2 border-t border-gray-100 pt-2">
                    <button
                      onClick={() => signOut({ callbackUrl: '/login' })}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <span>🚪</span>
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              </div>
            </aside>

            {/* ── Main Content ────────────────── */}
            <main className="flex-1 min-w-0">
              {children}
            </main>

            {/* ── Right Sidebar ───────────────── */}
            <aside className="w-60 flex-shrink-0 hidden lg:block">
              <div className="sticky top-20 space-y-4">

                {/* Quick Actions */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
                  <h3 className="font-bold text-gray-800 text-sm mb-3 flex items-center gap-1.5">
                    <span>⚡</span> Quick Actions
                  </h3>
                  <div className="space-y-1.5">
                    {[
                      { href: '/help-requests/create', emoji: '🆘', label: 'Request Help',  bg: 'bg-red-50    text-red-600    hover:bg-red-100'    },
                      { href: '/donate',               emoji: '💰', label: 'Donate Money',  bg: 'bg-green-50  text-green-600  hover:bg-green-100'  },
                      { href: '/events/create',        emoji: '🎉', label: 'Create Event',  bg: 'bg-purple-50 text-purple-600 hover:bg-purple-100' },
                      { href: '/item-donation/create', emoji: '📦', label: 'Donate Items',  bg: 'bg-blue-50   text-blue-600   hover:bg-blue-100'   },
                    ].map((a) => (
                      <Link
                        key={a.href}
                        href={a.href}
                        className={cn('flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors', a.bg)}
                      >
                        <span>{a.emoji}</span>
                        <span>{a.label}</span>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Stats */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
                  <h3 className="font-bold text-gray-800 text-sm mb-3 flex items-center gap-1.5">
                    <span>📊</span> Platform Stats
                  </h3>
                  <div className="space-y-2.5">
                    {[
                      { emoji: '🤝', label: 'Helped',     value: '10K+'  },
                      { emoji: '🏢', label: 'NGOs',       value: '500+'  },
                      { emoji: '💰', label: 'Donated',    value: '₹12L+' },
                      { emoji: '👥', label: 'Volunteers', value: '2K+'   },
                    ].map((s) => (
                      <div key={s.label} className="flex items-center justify-between py-1 border-b border-gray-50 last:border-0">
                        <div className="flex items-center gap-2">
                          <span>{s.emoji}</span>
                          <span className="text-gray-500 text-xs">{s.label}</span>
                        </div>
                        <span className="font-bold text-gray-800 text-xs">{s.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Promo */}
                <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-4 text-white">
                  <p className="font-bold text-sm mb-1">📱 Mobile App</p>
                  <p className="text-orange-100 text-xs mb-3 leading-relaxed">
                    Help people anywhere, anytime!
                  </p>
                  <button className="w-full bg-white text-orange-500 py-2 rounded-xl text-xs font-bold hover:bg-orange-50 transition-colors cursor-pointer">
                    Coming Soon →
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* ── Mobile Bottom Nav ───────────────── */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-lg md:hidden">
        <div className="flex justify-around items-center h-16 px-2">
          {[
            { href: '/dashboard',     emoji: '🏠', label: 'Home'    },
            { href: '/help-requests', emoji: '🆘', label: 'Help'    },
            { href: '/donate',        emoji: '💰', label: 'Donate'  },
            { href: '/events',        emoji: '🎉', label: 'Events'  },
            { href: '/profile',       emoji: '👤', label: 'Profile' },
          ].map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all',
                  active ? 'text-orange-500' : 'text-gray-400 hover:text-gray-600'
                )}
              >
                <span className="text-xl">{item.emoji}</span>
                <span className="text-xs font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile Side Menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-16 bottom-16 w-72 bg-white shadow-2xl overflow-y-auto">
            <div className="p-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white/25 flex items-center justify-center font-bold text-lg">
                  {initials(session.user?.name)}
                </div>
                <div>
                  <p className="font-bold">{session.user?.name}</p>
                  <p className="text-orange-100 text-xs capitalize">{session.user?.role}</p>
                </div>
              </div>
            </div>
            <nav className="p-3 space-y-0.5">
              {menuItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-colors',
                    pathname === item.href
                      ? 'bg-orange-500 text-white'
                      : 'text-gray-600 hover:bg-orange-50'
                  )}
                >
                  <span className="text-lg">{item.emoji}</span>
                  <span>{item.label}</span>
                </Link>
              ))}
              <div className="pt-2 mt-2 border-t border-gray-100">
                <button
                  onClick={() => signOut({ callbackUrl: '/login' })}
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <span>🚪</span>
                  <span>Sign Out</span>
                </button>
              </div>
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}