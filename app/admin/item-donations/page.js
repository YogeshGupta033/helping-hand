'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const statusConfig = {
  pending:   { color: 'bg-yellow-500/20 text-yellow-400', emoji: '⏳' },
  scheduled: { color: 'bg-blue-500/20   text-blue-400',   emoji: '📅' },
  picked_up: { color: 'bg-purple-500/20 text-purple-400', emoji: '🚚' },
  delivered: { color: 'bg-green-500/20  text-green-400',  emoji: '✅' },
  cancelled: { color: 'bg-red-500/20    text-red-400',    emoji: '❌' },
};

const nextStatus = {
  pending:   'scheduled',
  scheduled: 'picked_up',
  picked_up: 'delivered',
};

export default function AdminItemDonationsPage() {
  const [donations, setDonations]       = useState([]);  // ✅ Always array
  const [loading, setLoading]           = useState(true);
  const [updating, setUpdating]         = useState('');
  const [filterStatus, setFilterStatus] = useState('pending');

  useEffect(() => { fetchDonations(); }, []);

  const fetchDonations = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/item-donations?type=all');
      if (res.data.success) {
        // ✅ Always set array - never undefined
        setDonations(Array.isArray(res.data.donations) ? res.data.donations : []);
      }
    } catch (err) {
      console.error('Failed to load:', err);
      toast.error('Failed to load donations');
      setDonations([]); // ✅ Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    setUpdating(id);
    try {
      const res = await axios.patch(`/api/item-donations/${id}`, {
        status: newStatus,
      });
      if (res.data.success) {
        setDonations(prev =>
          prev.map(d => d._id === id ? { ...d, status: newStatus } : d)
        );
        toast.success(`✅ Status updated to ${newStatus}`);
      }
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdating('');
    }
  };

  const timeAgo = (d) => {
    const h = Math.floor((new Date() - new Date(d)) / 3600000);
    if (h < 1)  return 'Just now';
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };

  // ✅ Safe filter - donations is always array
  const filtered = donations.filter(d =>
    filterStatus === 'all' || d.status === filterStatus
  );

  // Count per status safely
  const getCount = (status) => donations.filter(d => d.status === status).length;

  return (
    <div className="p-6 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">📦 Item Donations</h1>
          <p className="text-gray-400 text-sm mt-1">
            {donations.length} total requests
          </p>
        </div>
        <button
          onClick={fetchDonations}
          className="bg-gray-800 border border-gray-700 text-gray-300 px-4 py-2 rounded-xl text-sm hover:bg-gray-700 transition-colors cursor-pointer"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Status Filter Cards */}
      <div className="grid grid-cols-5 gap-3">
        {Object.entries(statusConfig).map(([s, config]) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={cn(
              'p-3 rounded-xl border text-center transition-all cursor-pointer',
              filterStatus === s
                ? 'border-orange-500 bg-orange-500/10'
                : 'border-gray-800 bg-gray-900 hover:border-gray-700'
            )}
          >
            <p className="text-2xl mb-1">{config.emoji}</p>
            <p className="text-gray-300 text-xs font-semibold capitalize">
              {s.replace('_', ' ')}
            </p>
            <p className="text-orange-400 text-sm font-bold mt-0.5">
              {getCount(s)}
            </p>
          </button>
        ))}
      </div>

      {/* Donations List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-gray-900 rounded-2xl border border-gray-800 h-28 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-gray-900 rounded-2xl border border-gray-800">
          <p className="text-5xl mb-3">📦</p>
          <h3 className="text-gray-300 font-bold mb-1">
            No {filterStatus} donations
          </h3>
          <p className="text-gray-500 text-sm">
            {filterStatus === 'pending'
              ? 'No new donation requests right now'
              : `No donations in ${filterStatus} status`
            }
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((donation) => {
            const statusInfo = statusConfig[donation.status] || statusConfig.pending;
            const next       = nextStatus[donation.status];

            return (
              <div
                key={donation._id}
                className="bg-gray-900 rounded-2xl border border-gray-800 p-5 hover:border-gray-700 transition-colors"
              >
                <div className="flex items-start justify-between gap-4 flex-wrap">

                  {/* Left Content */}
                  <div className="flex-1 min-w-0">

                    {/* Status & Tracking */}
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      <span className="font-mono text-xs bg-orange-500/20 text-orange-400 px-2 py-1 rounded-full border border-orange-500/30">
                        🏷️ {donation.trackingCode}
                      </span>
                      <span className={cn(
                        'text-xs px-2 py-1 rounded-full font-semibold capitalize',
                        statusInfo.color
                      )}>
                        {statusInfo.emoji} {donation.status?.replace('_', ' ')}
                      </span>
                      <span className="text-gray-500 text-xs">
                        {timeAgo(donation.createdAt)}
                      </span>
                    </div>

                    {/* Items */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {donation.items?.map((item, i) => (
                        <span
                          key={i}
                          className="text-xs bg-gray-800 border border-gray-700 text-gray-300 px-3 py-1.5 rounded-lg flex items-center gap-1"
                        >
                          <span>📦</span>
                          <span className="font-semibold">{item.quantity}x</span>
                          <span>{item.name}</span>
                          <span className={cn(
                            'ml-1 px-1.5 py-0.5 rounded-full text-xs',
                            item.condition === 'new'  ? 'bg-green-500/20  text-green-400'  :
                            item.condition === 'good' ? 'bg-blue-500/20   text-blue-400'   :
                                                       'bg-yellow-500/20 text-yellow-400'
                          )}>
                            {item.condition}
                          </span>
                        </span>
                      ))}
                    </div>

                    {/* Details */}
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <span>👤</span>
                        <span>{donation.donor?.name || 'User'}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <span>📱</span>
                        <span>{donation.donor?.phone || 'No phone'}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <span>📍</span>
                        <span>{donation.pickupAddress?.address}, {donation.pickupAddress?.city}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <span>🗺️</span>
                        <span>{donation.pickupAddress?.state} {donation.pickupAddress?.pincode}</span>
                      </span>
                      {donation.pickupDate && (
                        <span className="flex items-center gap-1">
                          <span>📅</span>
                          <span>{new Date(donation.pickupDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                        </span>
                      )}
                      {donation.pickupTimeSlot && (
                        <span className="flex items-center gap-1">
                          <span>🕒</span>
                          <span>{donation.pickupTimeSlot}</span>
                        </span>
                      )}
                    </div>

                    {/* Donor Note */}
                    {donation.donorNote && (
                      <div className="mt-2 p-2 bg-gray-800 rounded-lg">
                        <p className="text-xs text-gray-400 italic">
                          📌 "{donation.donorNote}"
                        </p>
                      </div>
                    )}

                    {/* NGO */}
                    {donation.ngoName && (
                      <p className="text-xs text-purple-400 mt-2">
                        🏢 Assigned to: {donation.ngoName}
                      </p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-2 flex-shrink-0 min-w-[140px]">
                    {/* Progress Next Status */}
                    {next && (
                      <button
                        onClick={() => updateStatus(donation._id, next)}
                        disabled={updating === donation._id}
                        className="px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer capitalize disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {updating === donation._id ? (
                          <>
                            <svg className="animate-spin h-3 w-3" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                            <span>Updating...</span>
                          </>
                        ) : (
                          <>
                            <span>→</span>
                            <span>{next.replace('_', ' ')}</span>
                          </>
                        )}
                      </button>
                    )}

                    {/* Mark Delivered (if picked up) */}
                    {donation.status === 'picked_up' && (
                      <button
                        onClick={() => updateStatus(donation._id, 'delivered')}
                        disabled={updating === donation._id}
                        className="px-4 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        ✅ Mark Delivered
                      </button>
                    )}

                    {/* Cancel (only pending) */}
                    {donation.status === 'pending' && (
                      <button
                        onClick={() => updateStatus(donation._id, 'cancelled')}
                        disabled={updating === donation._id}
                        className="px-4 py-2 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                      >
                        ❌ Cancel
                      </button>
                    )}

                    {/* Completed badge */}
                    {donation.status === 'delivered' && (
                      <div className="px-4 py-2 bg-green-500/10 border border-green-500/30 text-green-400 rounded-xl text-xs font-semibold text-center">
                        🎉 Completed!
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}