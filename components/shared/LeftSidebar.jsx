'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function LeftSidebar() {
  const { data: session } = useSession();
  const pathname = usePathname();

  const getInitials = (name) => {
    if (!name) return 'U';
    const trimmed = name.trim();
    if (!trimmed) return 'U';
    const tokens = trimmed.split(/\s+/).filter(t => t);
    return tokens.slice(0, 2).map(n => n[0]).join('').toUpperCase();
  };
  
const menuItems = [
  { href: '/dashboard',     emoji: '🏠', label: 'Home Feed'      },
  { href: '/help-requests', emoji: '🆘', label: 'Help Requests'  },
  { href: '/my-requests',   emoji: '📋', label: 'My Requests'    }, // NEW
  { href: '/donate',        emoji: '💰', label: 'Donate'         },
  { href: '/volunteers',    emoji: '🧑‍🤝‍🧑', label: 'Volunteers' },
  { href: '/ngos',          emoji: '🏢', label: 'NGOs'           },
  { href: '/events',        emoji: '🎉', label: 'Events'         },
  { href: '/item-donation', emoji: '📦', label: 'Item Donations' },
  { href: '/messages',      emoji: '💬', label: 'Messages'       },
];

  const quickActions = [
    { href: '/help-requests/create', emoji: '🆘', label: 'Request Help',  color: 'bg-red-50 text-red-600 hover:bg-red-100'     },
    { href: '/donate',               emoji: '💰', label: 'Make Donation', color: 'bg-green-50 text-green-600 hover:bg-green-100' },
    { href: '/item-donation/create', emoji: '📦', label: 'Donate Items',  color: 'bg-blue-50 text-blue-600 hover:bg-blue-100'   },
  ];

  return (
    <div className="space-y-3">

      {/* ── Profile Card ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Cover Photo */}
        <div className="h-20 bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 relative">
          <div className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px)',
              backgroundSize: '20px 20px'
            }}
          />
        </div>

        <div className="px-4 pb-4">
          {/* Avatar */}
          <div className="flex items-end gap-3 -mt-7 mb-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-xl border-4 border-white shadow-lg">
              {getInitials(session?.user?.name)}
            </div>
            <div className="pb-1">
              <p className="font-bold text-gray-800 text-sm leading-tight">
                {session?.user?.name || 'User'}
              </p>
              <p className="text-xs text-gray-400 capitalize">
                {session?.user?.role || 'user'}
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-2 bg-orange-50 rounded-xl p-3 mb-3">
            {[
              { num: '0', label: 'Posts'  },
              { num: '0', label: 'Helped' },
              { num: '₹0', label: 'Given' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="font-bold text-orange-600">{stat.num}</p>
                <p className="text-xs text-gray-400">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Profile Button */}
          <Link
            href="/profile"
            className="block w-full text-center bg-orange-500 text-white py-2 rounded-xl text-sm font-semibold hover:bg-orange-600 transition-colors duration-200 shadow-sm"
          >
            View My Profile →
          </Link>
        </div>
      </div>

      {/* ── Navigation Menu ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-3">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest px-2 mb-2">
          Menu
        </p>
        <nav className="space-y-0.5">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                  isActive
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'
                }`}
              >
                <span className="text-lg">{item.emoji}</span>
                <span className="font-medium text-sm">{item.label}</span>
                {isActive && (
                  <span className="ml-auto text-orange-200 text-xs">●</span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* ── Quick Actions ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
          Quick Actions
        </p>
        <div className="space-y-2">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-colors duration-200 font-semibold text-sm ${action.color}`}
            >
              <span className="text-lg">{action.emoji}</span>
              <span>{action.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* ── Footer ── */}
      <div className="px-2 pb-2">
        <div className="flex flex-wrap gap-x-3 gap-y-1 justify-center">
          {['About', 'Privacy', 'Terms', 'Help', 'Contact'].map((link) => (
            <Link
              key={link}
              href={`/${link.toLowerCase()}`}
              className="text-xs text-gray-400 hover:text-orange-500 transition-colors"
            >
              {link}
            </Link>
          ))}
        </div>
        <p className="text-xs text-gray-300 text-center mt-2">
          🤝 Helping Hand © 2024
        </p>
      </div>
    </div>
  );
}