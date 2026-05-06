'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const statusConfig = {
  pending:     { label: 'Pending',     color: 'bg-yellow-100 text-yellow-700', emoji: '⏳', dot: 'bg-yellow-400' },
  accepted:    { label: 'Accepted',    color: 'bg-blue-100   text-blue-700',   emoji: '✅', dot: 'bg-blue-400'   },
  in_progress: { label: 'In Progress', color: 'bg-purple-100 text-purple-700', emoji: '🔄', dot: 'bg-purple-400' },
  completed:   { label: 'Completed',   color: 'bg-green-100  text-green-700',  emoji: '🎉', dot: 'bg-green-400'  },
  cancelled:   { label: 'Cancelled',   color: 'bg-gray-100   text-gray-500',   emoji: '❌', dot: 'bg-gray-400'   },
  expired:     { label: 'Expired',     color: 'bg-red-100    text-red-500',    emoji: '⌛', dot: 'bg-red-400'    },
};

const categoryEmojis = {
  food: '🍱', medical: '🏥', shelter: '🏠',
  education: '📚', clothes: '👕', financial: '💰',
  disaster: '🌊', elderly: '👴', children: '👶', other: '🤝',
};

export default function MyRequestsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [requests, setRequests]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [activeTab, setActiveTab]   = useState('all');
  const [deleteModal, setDeleteModal] = useState(null);
  const [completeModal, setCompleteModal] = useState(null);
  const [completionText, setCompletionText] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
    if (status === 'authenticated') {
      fetchMyRequests();
    }
  }, [status, router]);

  const fetchMyRequests = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/help-requests/my-requests');
      if (response.data.success) {
        setRequests(response.data.requests);
      } else {
        toast.error(response.data.message || 'Failed to load requests');
      }
    } catch (error) {
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  // ─── Delete Request ───────────────────────
  const handleDelete = async (requestId) => {
    setActionLoading(true);
    try {
      const response = await axios.delete(`/api/help-requests/${requestId}`);
      if (response.data.success) {
        setRequests(prev => prev.filter(r => r._id !== requestId));
        toast.success('Request deleted successfully! 🗑️');
        setDeleteModal(null);
      } else {
        toast.error(response.data.message || 'Failed to delete request');
      }
    } catch (error) {
      toast.error('Failed to delete request');
    } finally {
      setActionLoading(false);
    }
  };

  // ─── Complete Request ─────────────────────
  const handleComplete = async (requestId) => {
    if (!completionText.trim()) {
      toast.error('Please describe how the request was fulfilled');
      return;
    }
    setActionLoading(true);
    try {
      const response = await axios.patch(`/api/help-requests/${requestId}`, {
        status: 'completed',
        completionProof: {
          description: completionText,
          images: [],
        },
      });
      if (response.data.success) {
        setRequests(prev =>
          prev.map(r => r._id === requestId ? response.data.helpRequest : r)
        );
        toast.success('Request marked as completed! 🎉');
        setCompleteModal(null);
        setCompletionText('');
      } else {
        toast.error(response.data.message || 'Failed to complete request');
      }
    } catch (error) {
      toast.error('Failed to complete request');
    } finally {
      setActionLoading(false);
    }
  };

  // ─── Filter requests by tab ───────────────
  const filteredRequests = requests.filter(req => {
    if (activeTab === 'all') return true;
    return req.status === activeTab;
  });

  // ─── Count by status ──────────────────────
  const counts = {
    all:         requests.length,
    pending:     requests.filter(r => r.status === 'pending').length,
    accepted:    requests.filter(r => r.status === 'accepted').length,
    in_progress: requests.filter(r => r.status === 'in_progress').length,
    completed:   requests.filter(r => r.status === 'completed').length,
  };

  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60)    return 'Just now';
    if (seconds < 3600)  return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  if (status === 'loading' || loading) {
    return <LoadingState />;
  }

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold mb-1">📋 My Help Requests</h1>
              <p className="text-orange-100 text-sm">
                Manage and track all your requests
              </p>
            </div>
            <Link
              href="/help-requests/create"
              className="bg-white text-orange-500 px-5 py-2.5 rounded-xl font-bold hover:bg-orange-50 transition-colors shadow-md flex items-center gap-2"
            >
              <span>+</span>
              <span>New Request</span>
            </Link>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-4 gap-3 mt-6">
            {[
              { label: 'Total',       count: counts.all,         emoji: '📋' },
              { label: 'Pending',     count: counts.pending,     emoji: '⏳' },
              { label: 'In Progress', count: counts.in_progress, emoji: '🔄' },
              { label: 'Completed',   count: counts.completed,   emoji: '✅' },
            ].map((stat) => (
              <div key={stat.label} className="bg-white/20 rounded-xl p-3 text-center">
                <p className="text-xl font-bold">{stat.count}</p>
                <p className="text-orange-100 text-xs">{stat.emoji} {stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">

        {/* Tab Filter */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-2 mb-5">
          <div className="flex gap-1 overflow-x-auto">
            {[
              { id: 'all',         label: 'All',         count: counts.all         },
              { id: 'pending',     label: 'Pending',     count: counts.pending     },
              { id: 'accepted',    label: 'Accepted',    count: counts.accepted    },
              { id: 'in_progress', label: 'In Progress', count: counts.in_progress },
              { id: 'completed',   label: 'Completed',   count: counts.completed   },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 cursor-pointer',
                  activeTab === tab.id
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'text-gray-500 hover:bg-orange-50 hover:text-orange-500'
                )}
              >
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span className={cn(
                    'text-xs px-1.5 py-0.5 rounded-full font-bold',
                    activeTab === tab.id
                      ? 'bg-white/30 text-white'
                      : 'bg-gray-100 text-gray-500'
                  )}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Request Cards */}
        {filteredRequests.length === 0 ? (
          <EmptyState activeTab={activeTab} />
        ) : (
          <div className="space-y-4">
            {filteredRequests.map((request) => {
              const statusInfo = statusConfig[request.status] || statusConfig.pending;
              return (
                <div
                  key={request._id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-200"
                >
                  {/* Card Header */}
                  <div className="px-5 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{categoryEmojis[request.category] || '🤝'}</span>
                      <span className="text-xs font-semibold text-gray-600 capitalize">
                        {request.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={cn('w-2 h-2 rounded-full', statusInfo.dot)} />
                      <span className={cn('text-xs px-2.5 py-1 rounded-full font-semibold', statusInfo.color)}>
                        {statusInfo.emoji} {statusInfo.label}
                      </span>
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        {/* Title */}
                        <h3 className="font-bold text-gray-800 mb-1 line-clamp-1">
                          {request.title}
                        </h3>

                        {/* Description */}
                        <p className="text-gray-500 text-sm line-clamp-2 mb-3 leading-relaxed">
                          {request.description}
                        </p>

                        {/* Meta */}
                        <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                          <span>📍 {request.location ? `${request.location.city || ''} ${request.location.state || ''}`.trim() || 'Location unavailable' : 'Location unavailable'}</span>
                          <span>👥 {request.peopleCount} people</span>
                          <span>🕒 {timeAgo(request.createdAt)}</span>
                          <span>👁️ {request.views} views</span>
                        </div>

                        {/* Assigned Volunteer */}
                        {request.assignedTo && (
                          <div className="mt-3 flex items-center gap-2 p-2 bg-blue-50 rounded-lg">
                            <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold">
                              {request.assignedTo?.name?.[0]?.toUpperCase()}
                            </div>
                            <p className="text-xs text-blue-700 font-medium">
                              {request.assignedTo?.name} is helping you
                            </p>
                          </div>
                        )}

                        {/* Completion Proof */}
                        {request.status === 'completed' && request.completionProof?.description && (
                          <div className="mt-3 p-3 bg-green-50 rounded-xl border border-green-200">
                            <p className="text-xs font-semibold text-green-700 mb-1">
                              ✅ Completion Notes:
                            </p>
                            <p className="text-xs text-green-600">
                              {request.completionProof.description}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100 flex-wrap">

                      {/* View Button */}
                      <Link
                        href={`/help-requests/${request._id}`}
                        className="flex items-center gap-1.5 px-3 py-2 bg-orange-50 text-orange-600 rounded-xl text-sm font-semibold hover:bg-orange-100 transition-colors"
                      >
                        <span>👁️</span>
                        <span>View</span>
                      </Link>

                      {/* Complete Button */}
                      {['pending', 'accepted', 'in_progress'].includes(request.status) && (
                        <button
                          onClick={() => setCompleteModal(request)}
                          className="flex items-center gap-1.5 px-3 py-2 bg-green-50 text-green-600 rounded-xl text-sm font-semibold hover:bg-green-100 transition-colors cursor-pointer"
                        >
                          <span>✅</span>
                          <span>Mark Complete</span>
                        </button>
                      )}

                      {/* Delete Button */}
                      {['pending', 'cancelled', 'expired'].includes(request.status) && (
                        <button
                          onClick={() => setDeleteModal(request)}
                          className="flex items-center gap-1.5 px-3 py-2 bg-red-50 text-red-500 rounded-xl text-sm font-semibold hover:bg-red-100 transition-colors cursor-pointer"
                        >
                          <span>🗑️</span>
                          <span>Delete</span>
                        </button>
                      )}

                      {/* Share Button */}
                      <button
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(
                              `${window.location.origin}/help-requests/${request._id}`
                            );
                            toast.success('Link copied! 📋');
                          } catch (error) {
                            toast.error('Failed to copy link');
                          }
                        }}
                        className="flex items-center gap-1.5 px-3 py-2 bg-gray-50 text-gray-600 rounded-xl text-sm font-semibold hover:bg-gray-100 transition-colors cursor-pointer ml-auto"
                      >
                        <span>📤</span>
                        <span>Share</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ─── Delete Confirmation Modal ─── */}
      {deleteModal && (
        <Modal onClose={() => setDeleteModal(null)}>
          <div className="text-center">
            <div className="text-6xl mb-4">🗑️</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Delete Request?</h3>
            <p className="text-gray-500 text-sm mb-2">
              Are you sure you want to delete:
            </p>
            <p className="font-semibold text-gray-800 mb-6 px-4 py-3 bg-gray-50 rounded-xl">
              "{deleteModal.title}"
            </p>
            <p className="text-xs text-red-500 mb-6">
              ⚠️ This action cannot be undone!
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteModal(null)}
                className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteModal._id)}
                disabled={actionLoading}
                className="flex-1 py-3 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 transition-colors cursor-pointer disabled:opacity-50"
              >
                {actionLoading ? '⏳ Deleting...' : '🗑️ Yes, Delete'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ─── Complete Confirmation Modal ─── */}
      {completeModal && (
        <Modal onClose={() => { setCompleteModal(null); setCompletionText(''); }}>
          <div>
            <div className="text-center mb-4">
              <div className="text-5xl mb-3">🎉</div>
              <h3 className="text-xl font-bold text-gray-800 mb-1">
                Mark as Completed?
              </h3>
              <p className="text-gray-500 text-sm">
                "{completeModal.title}"
              </p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                How was this request fulfilled? <span className="text-red-500">*</span>
              </label>
              <textarea
                placeholder="Describe how the help was provided... e.g. Food was delivered by volunteer Rahul on 25th Dec"
                value={completionText}
                onChange={(e) => setCompletionText(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all text-sm resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { setCompleteModal(null); setCompletionText(''); }}
                className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleComplete(completeModal._id)}
                disabled={actionLoading || !completionText.trim()}
                className="flex-1 py-3 rounded-xl bg-green-500 text-white font-bold hover:bg-green-600 transition-colors cursor-pointer disabled:opacity-50"
              >
                {actionLoading ? '⏳ Saving...' : '✅ Mark Complete'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── Modal Component ────────────────────────────
function Modal({ children, onClose }) {
  const modalRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    if (modalRef.current) {
      modalRef.current.focus();
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div ref={modalRef} className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md z-10" tabIndex="-1">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 cursor-pointer text-xl"
        >
          ✕
        </button>
        {children}
      </div>
    </div>
  );
}

// ── Loading State ──────────────────────────────
function LoadingState() {
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-orange-500 h-48" />
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-white rounded-2xl p-5 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-3" />
            <div className="h-3 bg-gray-200 rounded mb-2" />
            <div className="h-3 bg-gray-200 rounded w-2/3" />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Empty State ────────────────────────────────
function EmptyState({ activeTab }) {
  return (
    <div className="text-center py-16">
      <div className="text-6xl mb-4">
        {activeTab === 'completed' ? '🎉' : '📋'}
      </div>
      <h3 className="text-xl font-bold text-gray-800 mb-2">
        {activeTab === 'completed'
          ? 'No completed requests yet'
          : activeTab === 'all'
          ? 'No requests yet!'
          : `No ${activeTab} requests`
        }
      </h3>
      <p className="text-gray-500 mb-6 text-sm">
        {activeTab === 'all'
          ? "You haven't posted any help requests yet."
          : 'Nothing here right now.'
        }
      </p>
      {activeTab === 'all' && (
        <Link
          href="/help-requests/create"
          className="inline-block bg-orange-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-orange-600 transition-colors shadow-md"
        >
          Post Your First Request 🆘
        </Link>
      )}
    </div>
  );
}