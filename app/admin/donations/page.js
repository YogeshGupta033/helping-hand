'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { cn } from '@/lib/utils';

export default function AdminDonationsPage() {
  const [donations, setDonations]     = useState([]);
  const [loading, setLoading]         = useState(true);
  const [totalAmount, setTotalAmount] = useState(0);

  useEffect(() => { fetchDonations(); }, []);

  const fetchDonations = async () => {
    try {
      const res = await axios.get('/api/donations?type=all');
      if (res.data.success) {
        setDonations(res.data.donations);
        setTotalAmount(res.data.totalAmount);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (n) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', maximumFractionDigits: 0,
    }).format(n || 0);
  };

  const timeAgo = (d) => {
    const h = Math.floor((new Date() - new Date(d)) / 3600000);
    if (h < 1)  return 'Just now';
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">💰 Donations</h1>
        <p className="text-gray-400 text-sm mt-1">All platform donations</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { emoji: '💰', label: 'Total Collected',  value: formatCurrency(totalAmount),                         color: 'from-green-600  to-green-700'  },
          { emoji: '📊', label: 'Transactions',     value: donations.length,                                    color: 'from-blue-600   to-blue-700'   },
          { emoji: '🏢', label: 'NGOs Supported',   value: new Set(donations.map(d => d.ngoName)).size,        color: 'from-orange-600 to-orange-700' },
        ].map((card) => (
          <div key={card.label} className={cn('bg-gradient-to-br rounded-2xl p-5 text-white border border-white/10', card.color)}>
            <p className="text-2xl mb-2">{card.emoji}</p>
            <p className="text-2xl font-bold">{card.value}</p>
            <p className="text-white/60 text-sm">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center">
            <div className="animate-spin text-4xl mb-3">⚙️</div>
            <p className="text-gray-500">Loading...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  {['Donor', 'NGO', 'Amount', 'Purpose', 'Receipt', 'Date'].map(h => (
                    <th key={h} className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {donations.map((d) => (
                  <tr key={d._id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                    <td className="px-5 py-4 text-gray-300 text-sm font-medium">
                      {d.isAnonymous ? '🎭 Anonymous' : d.donor?.name || 'User'}
                    </td>
                    <td className="px-5 py-4 text-gray-400 text-sm">
                      {d.ngoName || 'NGO'}
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-green-400 font-bold">{formatCurrency(d.amount)}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-xs bg-orange-500/20 text-orange-400 px-2 py-1 rounded-full capitalize">
                        {d.purpose}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-mono text-xs text-gray-500">
                        {d.receiptNumber || '—'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-gray-500 text-xs">
                      {timeAgo(d.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}