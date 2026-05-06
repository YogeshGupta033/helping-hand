'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import { cn } from '@/lib/utils';

const purposeConfig = {
  general:   { emoji: '🌐', label: 'General'   },
  food:      { emoji: '🍱', label: 'Food'       },
  medical:   { emoji: '🏥', label: 'Medical'    },
  education: { emoji: '📚', label: 'Education'  },
  shelter:   { emoji: '🏠', label: 'Shelter'    },
  disaster:  { emoji: '🌊', label: 'Disaster'   },
  children:  { emoji: '👶', label: 'Children'   },
  elderly:   { emoji: '👴', label: 'Elderly'    },
  other:     { emoji: '🤝', label: 'Other'      },
};

export default function MyDonationsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [donations, setDonations]     = useState([]);
  const [loading, setLoading]         = useState(true);
  const [totalAmount, setTotalAmount] = useState(0);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }
    if (status === 'authenticated') {
      fetchDonations();
    }
  }, [status]);

  const fetchDonations = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/donations?type=sent');
      if (response.data.success) {
        setDonations(response.data.donations);
        setTotalAmount(response.data.totalAmount);
      }
    } catch (error) {
      console.error('Failed to fetch donations:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60)    return 'Just now';
    if (seconds < 3600)  return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
    });
  };

  // Count unique NGOs
  const uniqueNGOs = new Set(donations.map(d => d.ngoName)).size;

  if (status === 'loading' || loading) {
    return <LoadingState />;
  }

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-green-600 text-white">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold mb-1">💰 My Donations</h1>
              <p className="text-green-100 text-sm">Your giving history & impact</p>
            </div>
            <Link
              href="/donate"
              className="bg-white text-green-600 px-5 py-2.5 rounded-xl font-bold hover:bg-green-50 transition-colors shadow-md flex items-center gap-2"
            >
              <span>💝</span>
              <span>Donate Again</span>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { emoji: '💰', label: 'Total Donated',   value: formatCurrency(totalAmount) },
              { emoji: '🏢', label: 'NGOs Supported',  value: uniqueNGOs                  },
              { emoji: '❤️',  label: 'Donations Made',  value: donations.length            },
            ].map((stat) => (
              <div key={stat.label} className="bg-white/20 rounded-xl p-3 text-center">
                <p className="text-xl">{stat.emoji}</p>
                <p className="text-xl font-bold">{stat.value}</p>
                <p className="text-green-100 text-xs mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">

        {/* Empty State */}
        {donations.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="text-6xl mb-4">💝</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              No Donations Yet
            </h3>
            <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">
              Start your giving journey today!
              Every donation makes a real difference.
            </p>
            <Link
              href="/donate"
              className="inline-flex items-center gap-2 bg-orange-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-orange-600 transition-colors shadow-md"
            >
              <span>💝</span>
              <span>Make Your First Donation</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">

            {/* Impact Banner */}
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-5 text-white">
              <p className="font-bold text-lg mb-1">
                🌟 Your Impact So Far
              </p>
              <p className="text-orange-100 text-sm">
                You've donated {formatCurrency(totalAmount)} to {uniqueNGOs} NGO{uniqueNGOs !== 1 ? 's' : ''}.
                You're making a real difference! 💪
              </p>
            </div>

            {/* Donation Cards */}
            {donations.map((donation) => {
              const purposeInfo = purposeConfig[donation.purpose] || purposeConfig.general;
              return (
                <div
                  key={donation._id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-200"
                >
                  <div className="p-5">
                    <div className="flex items-start gap-4">

                      {/* Purpose Icon */}
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center text-3xl flex-shrink-0 shadow-sm">
                        {purposeInfo.emoji}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 flex-wrap">
                          <div>
                            {/* NGO Name */}
                            <h3 className="font-bold text-gray-800 text-base">
                              {donation.ngoName || 'Unknown NGO'}
                            </h3>
                            {/* Category & City */}
                            {(donation.ngoCategory || donation.ngoCity) && (
                              <p className="text-xs text-gray-400 mt-0.5 capitalize">
                                {[donation.ngoCategory, donation.ngoCity].filter(Boolean).join(' • ')}
                              </p>
                            )}
                          </div>

                          {/* Amount */}
                          <div className="text-right flex-shrink-0">
                            <p className="text-xl font-bold text-green-600">
                              {formatCurrency(donation.amount)}
                            </p>
                            <span className={cn(
                              'text-xs px-2 py-0.5 rounded-full font-semibold',
                              donation.paymentStatus === 'completed'
                                ? 'bg-green-100 text-green-600'
                                : 'bg-yellow-100 text-yellow-600'
                            )}>
                              {donation.paymentStatus === 'completed' ? '✅ Paid' : '⏳ Pending'}
                            </span>
                          </div>
                        </div>

                        {/* Purpose & Time */}
                        <div className="flex items-center gap-3 mt-2 flex-wrap">
                          <span className="text-xs bg-orange-50 text-orange-600 px-2 py-0.5 rounded-full font-medium capitalize">
                            {purposeInfo.emoji} {purposeInfo.label}
                          </span>
                          <span className="text-xs text-gray-400">
                            🕒 {timeAgo(donation.createdAt)}
                          </span>
                          {donation.isAnonymous && (
                            <span className="text-xs bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full font-medium">
                              🎭 Anonymous
                            </span>
                          )}
                        </div>

                        {/* Message */}
                        {donation.message && (
                          <div className="mt-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                            <p className="text-xs text-gray-500 italic leading-relaxed">
                              "{donation.message}"
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Receipt Footer */}
                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400">🧾 Receipt:</span>
                        <span className="text-xs font-mono font-semibold text-gray-600">
                          {donation.receiptNumber || 'Processing...'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-400">
                        <span>NGO receives: {formatCurrency(donation.ngoReceives)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Bottom CTA */}
            <div className="text-center py-4">
              <Link
                href="/donate"
                className="inline-flex items-center gap-2 text-orange-500 font-semibold hover:text-orange-600 transition-colors"
              >
                <span>💝</span>
                <span>Donate to more NGOs →</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Loading State ──────────────────────────────
function LoadingState() {
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-green-500 h-52" />
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-white rounded-2xl p-5 animate-pulse">
            <div className="flex gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gray-200" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-2/3" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
                <div className="h-3 bg-gray-200 rounded w-1/3" />
              </div>
              <div className="w-20 h-8 bg-gray-200 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}