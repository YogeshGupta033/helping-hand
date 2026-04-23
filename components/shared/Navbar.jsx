'use client';

import { useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Navbar() {
  const { data: session } = useSession();
  const router = useRouter();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSignOut = async () => {
    await signOut({ redirect: false });
    router.push('/login');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getRoleBadge = (role) => {
    const badges = {
      user:      { label: 'User',      color: 'bg-blue-500'   },
      volunteer: { label: 'Volunteer', color: 'bg-green-500'  },
      ngo:       { label: 'NGO',       color: 'bg-purple-500' },
      admin:     { label: 'Admin',     color: 'bg-red-500'    },
    };
    return badges[role] || badges.user;
  };

  const badge = getRoleBadge(session?.user?.role);

  const navLinks = [
    { href: '/dashboard',     emoji: '🏠', label: 'Home'   },
    { href: '/help-requests', emoji: '🆘', label: 'Help'   },
    { href: '/donate',        emoji: '💰', label: 'Donate' },
    { href: '/events',        emoji: '🎉', label: 'Events' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-4">

          {/* ── LOGO ── */}
          <Link href="/dashboard" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-9 h-9 bg-orange-500 rounded-xl flex items-center justify-center shadow-md">
              <span className="text-xl">🤝</span>
            </div>
            <span className="font-bold text-gray-800 text-lg hidden sm:block">
              Helping<span className="text-orange-500"> Hand</span>
            </span>
          </Link>

          {/* ── SEARCH BAR ── */}
          <div className="flex-1 max-w-sm hidden md:block">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                🔍
              </span>
              <input
                type="text"
                placeholder="Search NGOs, volunteers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-gray-100 rounded-full border-2 border-transparent focus:outline-none focus:border-orange-300 focus:bg-white transition-all duration-200 text-sm text-gray-700 placeholder-gray-400"
              />
            </div>
          </div>

          {/* ── NAV LINKS ── */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex flex-col items-center px-3 py-1.5 rounded-xl hover:bg-orange-50 transition-colors duration-200 group min-w-[56px]"
              >
                <span className="text-xl">{link.emoji}</span>
                <span className="text-xs text-gray-500 group-hover:text-orange-500 transition-colors font-medium">
                  {link.label}
                </span>
              </Link>
            ))}
          </div>

          {/* ── RIGHT SIDE ── */}
          <div className="flex items-center gap-2">

            {/* Notification Bell */}
            <button 
              className="relative p-2.5 rounded-xl hover:bg-orange-50 transition-colors duration-200 cursor-pointer"
              aria-label="Open notifications"
              onClick={() => {
                // TODO: Implement notification panel
                console.log('Open notifications');
              }}
            >
              <span className="text-xl">🔔</span>
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center font-bold leading-none">
                3
              </span>
            </button>

            {/* Messages */}
            <Link
              href="/messages"
              className="relative p-2.5 rounded-xl hover:bg-orange-50 transition-colors duration-200 hidden sm:block"
              aria-label="Messages"
            >
              <span className="text-xl">💬</span>
            </Link>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-xl hover:bg-orange-50 transition-colors duration-200 cursor-pointer border-2 border-transparent hover:border-orange-200"
                aria-haspopup="menu"
                aria-expanded={showDropdown}
              >
                {/* Avatar */}
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                  {getInitials(session?.user?.name)}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold text-gray-800 leading-tight">
                    {session?.user?.name?.split(' ')[0] || 'User'}
                  </p>
                  <p className="text-xs text-gray-400 leading-tight capitalize">
                    {session?.user?.role || 'user'}
                  </p>
                </div>
                <span className="text-gray-400 text-xs hidden sm:block">▼</span>
              </button>

              {/* Dropdown */}
              {showDropdown && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)} />
                  <div className="absolute right-0 top-12 w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 z-20 overflow-hidden" role="menu">

                    {/* Header */}
                    <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-white/25 flex items-center justify-center text-white font-bold text-lg">
                          {getInitials(session?.user?.name)}
                        </div>
                        <div className="flex-1">
                          <p className="text-white font-bold">
                            {session?.user?.name || 'User'}
                          </p>
                          <p className="text-orange-100 text-xs truncate">
                            {session?.user?.email}
                          </p>
                          <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-bold text-white ${badge.color}`}>
                            {badge.label}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Menu Items */}
                    <div className="p-2">
                      {[
                        { href: '/profile',      emoji: '👤', label: 'My Profile'       },
                        { href: '/my-requests',  emoji: '🆘', label: 'My Help Requests' },
                        { href: '/my-donations', emoji: '💰', label: 'My Donations'     },
                        { href: '/settings',     emoji: '⚙️', label: 'Settings'         },
                      ].map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setShowDropdown(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors duration-200"
                          role="menuitem"
                        >
                          <span className="text-xl">{item.emoji}</span>
                          <span className="font-medium text-sm">{item.label}</span>
                        </Link>
                      ))}

                      <div className="h-px bg-gray-100 my-2" />

                      <button
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-500 hover:bg-red-50 transition-colors duration-200 cursor-pointer"
                        role="menuitem"
                      >
                        <span className="text-xl">🚪</span>
                        <span className="font-medium text-sm">Sign Out</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Mobile Menu */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="p-2 rounded-xl hover:bg-gray-100 md:hidden cursor-pointer"
              aria-expanded={showMobileMenu}
            >
              <span className="text-xl">{showMobileMenu ? '✕' : '☰'}</span>
            </button>
          </div>
        </div>

        {/* Mobile Menu Expanded */}
        {showMobileMenu && (
          <div className="md:hidden pb-4 space-y-2 border-t border-gray-100 pt-3">
            <input
              type="text"
              placeholder="Search..."
              className="w-full px-4 py-2.5 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
            />
            <div className="grid grid-cols-4 gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setShowMobileMenu(false)}
                  className="flex flex-col items-center py-2 rounded-xl hover:bg-orange-50 transition-colors"
                >
                  <span className="text-2xl">{link.emoji}</span>
                  <span className="text-xs text-gray-500 mt-1">{link.label}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}