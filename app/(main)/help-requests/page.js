'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { cn } from '@/lib/utils';

const categories = [
  { id: 'all',       emoji: '🌐', label: 'All'       },
  { id: 'food',      emoji: '🍱', label: 'Food'      },
  { id: 'medical',   emoji: '🏥', label: 'Medical'   },
  { id: 'shelter',   emoji: '🏠', label: 'Shelter'   },
  { id: 'education', emoji: '📚', label: 'Education' },
  { id: 'clothes',   emoji: '👕', label: 'Clothes'   },
  { id: 'financial', emoji: '💰', label: 'Financial' },
  { id: 'disaster',  emoji: '🌊', label: 'Disaster'  },
  { id: 'other',     emoji: '🤝', label: 'Other'     },
];

const urgencyConfig = {
  low:      { emoji: '🟢', label: 'Low',      color: 'bg-green-100  text-green-700'  },
  medium:   { emoji: '🟡', label: 'Medium',   color: 'bg-yellow-100 text-yellow-700' },
  high:     { emoji: '🟠', label: 'High',     color: 'bg-orange-100 text-orange-700' },
  critical: { emoji: '🔴', label: 'Critical', color: 'bg-red-100    text-red-700'    },
};

const statusConfig = {
  pending:     { label: 'Pending',     color: 'bg-yellow-100 text-yellow-700' },
  accepted:    { label: 'Accepted',    color: 'bg-blue-100   text-blue-700'   },
  in_progress: { label: 'In Progress', color: 'bg-purple-100 text-purple-700' },
  completed:   { label: 'Completed',   color: 'bg-green-100  text-green-700'  },
};

export default function HelpRequestsPage() {
  const [requests, setRequests]           = useState([]);
  const [loading, setLoading]             = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedUrgency, setSelectedUrgency]   = useState('all');
  const [searchCity, setSearchCity]       = useState('');
  const [pagination, setPagination]       = useState({});

  const fetchRequests = async () => {
    const controller = new AbortController();
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('status', 'pending');
      if (selectedCategory !== 'all') params.set('category', selectedCategory);
      if (selectedUrgency  !== 'all') params.set('urgency',  selectedUrgency);
      if (searchCity.trim())          params.set('city',     searchCity.trim());

      const response = await axios.get(`/api/help-requests?${params}`, {
        signal: controller.signal,
      });
      if (response.data.success) {
        setRequests(response.data.requests);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Failed to fetch requests:', error);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [selectedCategory, selectedUrgency]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchRequests();
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold mb-1">🆘 Help Requests</h1>
              <p className="text-orange-100 text-sm">
                {pagination.total || 0} people need help right now
              </p>
            </div>
            <Link
              href="/help-requests/create"
              className="bg-white text-orange-500 px-5 py-2.5 rounded-xl font-bold hover:bg-orange-50 transition-colors duration-200 shadow-md flex items-center gap-2"
            >
              <span>+</span>
              <span>Post Request</span>
            </Link>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="mt-4 flex gap-2">
            <div className="flex-1 relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-300">📍</span>
              <input
                type="text"
                placeholder="Search by city..."
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-white/20 backdrop-blur rounded-xl border border-white/30 text-white placeholder-orange-200 focus:outline-none focus:bg-white/30 transition-all text-sm"
              />
            </div>
            <button
              type="submit"
              className="bg-white text-orange-500 px-5 py-2.5 rounded-xl font-semibold hover:bg-orange-50 transition-colors cursor-pointer text-sm"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">

        {/* Category Filter */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-3 mb-4">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  'flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 cursor-pointer',
                  selectedCategory === cat.id
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'text-gray-500 hover:bg-orange-50 hover:text-orange-500'
                )}
              >
                <span>{cat.emoji}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Urgency Filter */}
        <div className="flex gap-2 mb-4 flex-wrap">
          {[
            { id: 'all',      label: '⚡ All Urgency' },
            { id: 'critical', label: '🔴 Critical'    },
            { id: 'high',     label: '🟠 High'        },
            { id: 'medium',   label: '🟡 Medium'      },
            { id: 'low',      label: '🟢 Low'         },
          ].map((u) => (
            <button
              key={u.id}
              onClick={() => setSelectedUrgency(u.id)}
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer',
                selectedUrgency === u.id
                  ? 'bg-orange-500 text-white'
                  : 'bg-white text-gray-600 hover:bg-orange-50 border border-gray-200'
              )}
            >
              {u.label}
            </button>
          ))}
        </div>

        {/* Results */}
        {loading ? (
          <LoadingGrid />
        ) : requests.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {requests.map((req) => (
              <RequestCard key={req._id} request={req} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Request Card Component ─────────────────────
function RequestCard({ request }) {
  const urgency = urgencyConfig[request.urgency] || urgencyConfig.medium;
  const status  = statusConfig[request.status]   || statusConfig.pending;

  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60)   return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400)return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const categoryEmojis = {
    food: '🍱', medical: '🏥', shelter: '🏠',
    education: '📚', clothes: '👕', financial: '💰',
    disaster: '🌊', elderly: '👴', children: '👶', other: '🤝',
  };

  return (
    <Link href={`/help-requests/${request._id}`}>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md hover:border-orange-200 transition-all duration-200 cursor-pointer group">

        {/* Top Bar */}
        <div className="px-4 py-2 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">{categoryEmojis[request.category] || '🤝'}</span>
            <span className="text-xs font-semibold text-gray-600 capitalize">{request.category}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', urgency.color)}>
              {urgency.emoji} {urgency.label}
            </span>
          </div>
        </div>

        <div className="p-4">
          {/* Title */}
          <h3 className="font-bold text-gray-800 mb-2 group-hover:text-orange-600 transition-colors line-clamp-2">
            {request.title}
          </h3>

          {/* Description */}
          <p className="text-gray-500 text-sm line-clamp-2 mb-3 leading-relaxed">
            {request.description}
          </p>

          {/* Meta Info */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span>📍</span>
              <span>{request.location ? `${request.location.city || ''} ${request.location.state || ''}`.trim() || 'Location unknown' : 'Location unknown'}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span>👥</span>
              <span>{request.peopleCount} {request.peopleCount === 1 ? 'person' : 'people'} need help</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span>🕒</span>
              <span>{timeAgo(request.createdAt)}</span>
              <span>•</span>
              <span>👁️ {request.views} views</span>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs font-bold">
                {request.isAnonymous
                  ? '?'
                  : request.createdBy?.name?.[0]?.toUpperCase() || 'U'
                }
              </div>
              <span className="text-xs text-gray-500">
                {request.isAnonymous ? 'Anonymous' : request.createdBy?.name || 'User'}
              </span>
            </div>

            <span className="text-xs bg-orange-500 text-white px-3 py-1 rounded-full font-semibold group-hover:bg-orange-600 transition-colors">
              Help Now →
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

// ── Loading Skeleton ───────────────────────────
function LoadingGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 animate-pulse">
          <div className="h-4 bg-gray-200 rounded mb-3 w-3/4" />
          <div className="h-3 bg-gray-200 rounded mb-2" />
          <div className="h-3 bg-gray-200 rounded mb-2 w-5/6" />
          <div className="h-3 bg-gray-200 rounded w-2/3" />
        </div>
      ))}
    </div>
  );
}

// ── Empty State ────────────────────────────────
function EmptyState() {
  return (
    <div className="text-center py-16">
      <div className="text-6xl mb-4">🎉</div>
      <h3 className="text-xl font-bold text-gray-800 mb-2">
        No Requests Found!
      </h3>
      <p className="text-gray-500 mb-6">
        Either all requests have been resolved or no requests match your filters.
      </p>
      <Link
        href="/help-requests/create"
        className="inline-block bg-orange-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-orange-600 transition-colors"
      >
        Post a Help Request
      </Link>
    </div>
  );
}