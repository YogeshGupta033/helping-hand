'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function AdminDashboard() {
  const [stats, setStats]     = useState(null);
  const [recent, setRecent]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/admin/stats');
      if (res.data.success) {
        setStats(res.data.stats);
        setRecent(res.data.recent);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (n) => {
    if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
    if (n >= 1000)   return `₹${(n / 1000).toFixed(1)}K`;
    return `₹${n || 0}`;
  };

  const timeAgo = (date) => {
    const h = Math.floor((new Date() - new Date(date)) / 3600000);
    if (h < 1)  return 'Just now';
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[1,2,3,4].map(i => (
            <div key={i} className="bg-gray-900 rounded-2xl h-28 animate-pulse border border-gray-800" />
          ))}
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Users',
      value: stats?.users?.total || 0,
      emoji: '👥',
      sub:   `${stats?.users?.volunteers || 0} volunteers • ${stats?.users?.ngos || 0} NGOs`,
      gradient: 'from-blue-600 to-blue-700',
      glow:     'shadow-blue-500/25',
      href:  '/admin/users',
    },
    {
      title: 'Help Requests',
      value: stats?.requests?.total || 0,
      emoji: '🆘',
      sub:   `${stats?.requests?.pending || 0} pending`,
      gradient: 'from-red-600 to-red-700',
      glow:     'shadow-red-500/25',
      href:  '/admin/requests',
    },
    {
      title: 'Donations',
      value: formatCurrency(stats?.donations?.amount || 0),
      emoji: '💰',
      sub:   `${stats?.donations?.count || 0} transactions`,
      gradient: 'from-green-600 to-green-700',
      glow:     'shadow-green-500/25',
      href:  '/admin/donations',
    },
    {
      title: 'Total Posts',
      value: stats?.content?.posts || 0,
      emoji: '📝',
      sub:   `${stats?.content?.events || 0} events`,
      gradient: 'from-purple-600 to-purple-700',
      glow:     'shadow-purple-500/25',
      href:  '/admin/posts',
    },
  ];

  return (
    <div className="p-6 space-y-6">

      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            📊 Dashboard Overview
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Real-time platform statistics
          </p>
        </div>
        <button
          onClick={fetchStats}
          className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer border border-gray-700"
        >
          <span>🔄</span>
          <span>Refresh</span>
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <Link key={card.title} href={card.href}>
            <div className={cn(
              'rounded-2xl p-5 text-white bg-gradient-to-br cursor-pointer hover:scale-105 transition-all duration-200 shadow-lg border border-white/10',
              card.gradient,
              card.glow
            )}>
              <div className="flex items-center justify-between mb-3">
                <p className="text-white/70 text-sm font-medium">{card.title}</p>
                <span className="text-2xl">{card.emoji}</span>
              </div>
              <p className="text-3xl font-bold mb-1">{card.value}</p>
              <p className="text-white/60 text-xs">{card.sub}</p>
              <p className="text-white/40 text-xs mt-2">Click to manage →</p>
            </div>
          </Link>
        ))}
      </div>

      {/* User Type Breakdown */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { emoji: '👤', label: 'General Users', value: stats?.users?.public || 0,      color: 'border-blue-500/30   bg-blue-500/10   text-blue-400'   },
          { emoji: '🤝', label: 'Volunteers',    value: stats?.users?.volunteers || 0,  color: 'border-green-500/30  bg-green-500/10  text-green-400'  },
          { emoji: '🏢', label: 'NGOs',          value: stats?.users?.ngos || 0,        color: 'border-orange-500/30 bg-orange-500/10 text-orange-400' },
        ].map((stat) => (
          <div key={stat.label} className={cn('rounded-2xl p-4 text-center border', stat.color)}>
            <p className="text-3xl mb-2">{stat.emoji}</p>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm font-medium mt-1 opacity-80">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Recent Users */}
        <AdminCard title="New Users" emoji="👥" href="/admin/users">
          {recent?.users?.map((user) => (
            <div key={user._id} className="flex items-center gap-3 py-2.5 border-b border-gray-800 last:border-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {user.name?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-gray-200 text-sm font-medium truncate">{user.name}</p>
                <p className="text-gray-500 text-xs truncate">{user.email}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <span className={cn(
                  'text-xs px-2 py-0.5 rounded-full font-semibold',
                  user.role === 'ngo'       ? 'bg-purple-500/20 text-purple-400' :
                  user.role === 'volunteer' ? 'bg-green-500/20  text-green-400'  :
                                             'bg-blue-500/20   text-blue-400'
                )}>
                  {user.role}
                </span>
                <p className="text-gray-600 text-xs mt-0.5">{timeAgo(user.createdAt)}</p>
              </div>
            </div>
          ))}
        </AdminCard>

        {/* Recent Requests */}
        <AdminCard title="Help Requests" emoji="🆘" href="/admin/requests">
          {recent?.requests?.map((req) => (
            <div key={req._id} className="py-2.5 border-b border-gray-800 last:border-0">
              <p className="text-gray-200 text-sm font-medium truncate mb-1">
                {req.title}
              </p>
              <div className="flex items-center justify-between">
                <p className="text-gray-500 text-xs">
                  {req.createdBy?.name || 'User'}
                </p>
                <span className={cn(
                  'text-xs px-2 py-0.5 rounded-full font-semibold',
                  req.urgency === 'critical' ? 'bg-red-500/20    text-red-400'    :
                  req.urgency === 'high'     ? 'bg-orange-500/20 text-orange-400' :
                                             'bg-yellow-500/20 text-yellow-400'
                )}>
                  {req.urgency}
                </span>
              </div>
              <p className="text-gray-600 text-xs mt-0.5">{timeAgo(req.createdAt)}</p>
            </div>
          ))}
        </AdminCard>

        {/* Recent Donations */}
        <AdminCard title="Donations" emoji="💰" href="/admin/donations">
          {recent?.donations?.map((d) => (
            <div key={d._id} className="flex items-center justify-between py-2.5 border-b border-gray-800 last:border-0">
              <div className="min-w-0">
                <p className="text-gray-200 text-sm font-medium truncate">
                  {d.isAnonymous ? '🎭 Anonymous' : d.donor?.name}
                </p>
                <p className="text-gray-500 text-xs truncate">→ {d.ngoName}</p>
                <p className="text-gray-600 text-xs">{timeAgo(d.createdAt)}</p>
              </div>
              <p className="text-green-400 font-bold text-base flex-shrink-0 ml-2">
                ₹{d.amount?.toLocaleString('en-IN')}
              </p>
            </div>
          ))}
        </AdminCard>
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-900 rounded-2xl border border-gray-800 p-5">
        <h3 className="text-white font-bold mb-4 flex items-center gap-2">
          <span>⚡</span> Quick Actions
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { href: '/admin/users?role=ngo',    emoji: '🏢', label: 'Approve NGOs',    color: 'bg-purple-500/10 border-purple-500/30 text-purple-400 hover:bg-purple-500/20' },
            { href: '/admin/requests',          emoji: '🆘', label: 'Review Requests', color: 'bg-red-500/10    border-red-500/30    text-red-400    hover:bg-red-500/20'    },
            { href: '/admin/item-donations',    emoji: '📦', label: 'Item Donations',  color: 'bg-blue-500/10   border-blue-500/30   text-blue-400   hover:bg-blue-500/20'   },
            { href: '/admin/posts',             emoji: '📝', label: 'Moderate Posts',  color: 'bg-green-500/10  border-green-500/30  text-green-400  hover:bg-green-500/20'  },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className={cn(
                'flex items-center gap-3 p-4 rounded-xl font-semibold text-sm border transition-all cursor-pointer',
                action.color
              )}
            >
              <span className="text-2xl">{action.emoji}</span>
              <span>{action.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

// Helper Component
function AdminCard({ title, emoji, href, children }) {
  return (
    <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-800 flex items-center justify-between">
        <h3 className="text-white font-bold flex items-center gap-2">
          <span>{emoji}</span>
          <span>{title}</span>
        </h3>
        <Link
          href={href}
          className="text-xs text-orange-400 hover:text-orange-300 font-semibold transition-colors"
        >
          View all →
        </Link>
      </div>
      <div className="px-5 py-2">
        {children}
      </div>
    </div>
  );
}