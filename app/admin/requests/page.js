'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const urgencyConfig = {
  low:      { color: 'bg-green-500/20  text-green-400',  emoji: '🟢' },
  medium:   { color: 'bg-yellow-500/20 text-yellow-400', emoji: '🟡' },
  high:     { color: 'bg-orange-500/20 text-orange-400', emoji: '🟠' },
  critical: { color: 'bg-red-500/20    text-red-400',    emoji: '🔴' },
};

const statusConfig = {
  pending:     { color: 'bg-yellow-500/20 text-yellow-400', emoji: '⏳' },
  accepted:    { color: 'bg-blue-500/20   text-blue-400',   emoji: '✅' },
  in_progress: { color: 'bg-purple-500/20 text-purple-400', emoji: '🔄' },
  completed:   { color: 'bg-green-500/20  text-green-400',  emoji: '🎉' },
  cancelled:   { color: 'bg-gray-500/20   text-gray-400',   emoji: '❌' },
};

export default function AdminRequestsPage() {
  const [requests, setRequests]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [filterStatus, setFilterStatus] = useState('pending');
  const [pagination, setPagination]     = useState({});
  const [deleting, setDeleting]         = useState('');

  useEffect(() => { fetchRequests(); }, [filterStatus]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('status', filterStatus);
      params.set('limit',  '25');
      const res = await axios.get(`/api/help-requests?${params}`);
      if (res.data.success) {
        setRequests(res.data.requests);
        setPagination(res.data.pagination);
      }
    } catch {
      toast.error('Failed to fetch');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!confirm(`Delete "${title}"?`)) return;
    setDeleting(id);
    try {
      await axios.delete(`/api/help-requests/${id}`);
      setRequests(prev => prev.filter(r => r._id !== id));
      toast.success('Request deleted!');
    } catch {
      toast.error('Failed to delete');
    } finally {
      setDeleting('');
    }
  };

  const timeAgo = (d) => {
    const h = Math.floor((new Date() - new Date(d)) / 3600000);
    if (h < 1) return 'Just now';
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };

  const statuses = ['pending', 'accepted', 'in_progress', 'completed', 'cancelled'];

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">🆘 Help Requests</h1>
        <p className="text-gray-400 text-sm mt-1">
          {pagination.total || requests.length} requests
        </p>
      </div>

      {/* Filter */}
      <div className="bg-gray-900 rounded-2xl border border-gray-800 p-3 flex gap-2 overflow-x-auto">
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={cn(
              'px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all cursor-pointer capitalize border',
              filterStatus === s
                ? 'bg-orange-500 border-orange-500 text-white'
                : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-orange-500/50'
            )}
          >
            {statusConfig[s]?.emoji} {s.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-3">
        {loading ? (
          [...Array(5)].map((_, i) => (
            <div key={i} className="bg-gray-900 rounded-2xl border border-gray-800 h-24 animate-pulse" />
          ))
        ) : requests.length === 0 ? (
          <div className="text-center py-16 bg-gray-900 rounded-2xl border border-gray-800">
            <p className="text-5xl mb-3">🆘</p>
            <p className="text-gray-400">No {filterStatus} requests</p>
          </div>
        ) : (
          requests.map((req) => {
            const urgency = urgencyConfig[req.urgency] || urgencyConfig.medium;
            const status  = statusConfig[req.status]  || statusConfig.pending;
            return (
              <div key={req._id} className="bg-gray-900 rounded-2xl border border-gray-800 p-4 hover:border-gray-700 transition-colors">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <h3 className="text-gray-200 font-bold truncate">{req.title}</h3>
                      <span className={cn('text-xs px-2 py-0.5 rounded-full font-semibold', urgency.color)}>
                        {urgency.emoji} {req.urgency}
                      </span>
                      <span className={cn('text-xs px-2 py-0.5 rounded-full font-semibold', status.color)}>
                        {status.emoji} {req.status?.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-gray-500 text-sm line-clamp-1 mb-2">{req.description}</p>
                    <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                      <span>👤 {req.createdBy?.name || 'User'}</span>
                      <span>📍 {req.location?.city}, {req.location?.state}</span>
                      <span>🏷️ {req.category}</span>
                      <span>🕒 {timeAgo(req.createdAt)}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 flex-shrink-0">
                    <Link
                      href={`/help-requests/${req._id}`}
                      className="px-3 py-1.5 bg-blue-500/10 border border-blue-500/30 text-blue-400 rounded-xl text-xs font-semibold hover:bg-blue-500/20 transition-colors"
                    >
                      👁️ View
                    </Link>
                    <button
                      onClick={() => handleDelete(req._id, req.title)}
                      disabled={deleting === req._id}
                      className="px-3 py-1.5 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl text-xs font-semibold hover:bg-red-500/20 transition-colors cursor-pointer"
                    >
                      {deleting === req._id ? '⏳' : '🗑️ Delete'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}