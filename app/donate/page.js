'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const categories = [
  { id: 'all',         emoji: '🌐', label: 'All NGOs'    },
  { id: 'education',   emoji: '📚', label: 'Education'   },
  { id: 'health',      emoji: '🏥', label: 'Health'      },
  { id: 'food',        emoji: '🍱', label: 'Food'        },
  { id: 'shelter',     emoji: '🏠', label: 'Shelter'     },
  { id: 'environment', emoji: '🌱', label: 'Environment' },
  { id: 'children',    emoji: '👶', label: 'Children'    },
  { id: 'elderly',     emoji: '👴', label: 'Elderly'     },
  { id: 'women',       emoji: '👩', label: 'Women'       },
  { id: 'disaster',    emoji: '🌊', label: 'Disaster'    },
];

const quickAmounts = [100, 500, 1000, 2000, 5000, 10000];

// ─── Dummy NGOs (until real NGOs register) ────
const dummyNGOs = [
  {
    _id: 'ngo1',
    name: 'Care Foundation',
    ngoDetails: {
      ngoName: 'Care Foundation',
      category: 'education',
      description: 'Providing quality education to underprivileged children across India.',
      isApproved: true,
    },
    location: { city: 'Mumbai', state: 'Maharashtra' },
    stats: { totalDonations: 245 },
    emoji: '📚',
    totalRaised: 125000,
    goal: 200000,
  },
  {
    _id: 'ngo2',
    name: 'Hope Medical Trust',
    ngoDetails: {
      ngoName: 'Hope Medical Trust',
      category: 'health',
      description: 'Free medical camps and medicines for rural communities.',
      isApproved: true,
    },
    location: { city: 'Delhi', state: 'Delhi' },
    stats: { totalDonations: 189 },
    emoji: '🏥',
    totalRaised: 89000,
    goal: 150000,
  },
  {
    _id: 'ngo3',
    name: 'Green Earth Foundation',
    ngoDetails: {
      ngoName: 'Green Earth Foundation',
      category: 'environment',
      description: 'Planting trees and cleaning rivers for a better tomorrow.',
      isApproved: true,
    },
    location: { city: 'Bangalore', state: 'Karnataka' },
    stats: { totalDonations: 312 },
    emoji: '🌱',
    totalRaised: 67000,
    goal: 100000,
  },
  {
    _id: 'ngo4',
    name: 'Bal Shakti Trust',
    ngoDetails: {
      ngoName: 'Bal Shakti Trust',
      category: 'children',
      description: 'Rescuing and rehabilitating street children.',
      isApproved: true,
    },
    location: { city: 'Pune', state: 'Maharashtra' },
    stats: { totalDonations: 156 },
    emoji: '👶',
    totalRaised: 45000,
    goal: 80000,
  },
  {
    _id: 'ngo5',
    name: 'Annadaata Food Bank',
    ngoDetails: {
      ngoName: 'Annadaata Food Bank',
      category: 'food',
      description: 'Feeding hungry families with daily nutritious meals.',
      isApproved: true,
    },
    location: { city: 'Chennai', state: 'Tamil Nadu' },
    stats: { totalDonations: 421 },
    emoji: '🍱',
    totalRaised: 198000,
    goal: 250000,
  },
  {
    _id: 'ngo6',
    name: 'Shelter India',
    ngoDetails: {
      ngoName: 'Shelter India',
      category: 'shelter',
      description: 'Building homes for homeless families across rural India.',
      isApproved: true,
    },
    location: { city: 'Jaipur', state: 'Rajasthan' },
    stats: { totalDonations: 98 },
    emoji: '🏠',
    totalRaised: 320000,
    goal: 500000,
  },
];

export default function DonatePage() {
  const { data: session } = useSession();
  const router            = useRouter();
  const searchParams      = useSearchParams();

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery]           = useState('');
  const [selectedNGO, setSelectedNGO]           = useState(null);
  const [donationModal, setDonationModal]       = useState(false);
  const [successModal, setSuccessModal]         = useState(false);
  const [loading, setLoading]                   = useState(false);

  const [donationForm, setDonationForm] = useState({
    amount:      '',
    customAmount: '',
    purpose:     'general',
    message:     '',
    isAnonymous: false,
  });

  const [lastDonation, setLastDonation] = useState(null);

  // Filter NGOs
  const filteredNGOs = dummyNGOs.filter((ngo) => {
    const matchCategory = selectedCategory === 'all' ||
      ngo.ngoDetails.category === selectedCategory;
    const matchSearch = !searchQuery ||
      ngo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ngo.location.city.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const handleDonateClick = (ngo) => {
    if (!session) {
      toast.error('Please login to donate!');
      router.push('/login');
      return;
    }
    setSelectedNGO(ngo);
    setDonationModal(true);
  };

  const getFinalAmount = () => {
    if (donationForm.amount === 'custom') {
      return Number(donationForm.customAmount) || 0;
    }
    return Number(donationForm.amount) || 0;
  };

  const handleDonate = async () => {
    const finalAmount = getFinalAmount();

    if (!finalAmount || finalAmount < 1) {
      toast.error('Please enter a valid amount!');
      return;
    }

    if (finalAmount > 100000) {
      toast.error('Maximum donation is ₹1,00,000');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/donations', {
        ngoId:       selectedNGO._id,
        amount:      finalAmount,
        purpose:     donationForm.purpose,
        message:     donationForm.message,
        isAnonymous: donationForm.isAnonymous,
      });

      if (response.data.success) {
        setLastDonation({
          ...response.data.donation,
          ngoName: selectedNGO.name,
          amount:  finalAmount,
        });
        setDonationModal(false);
        setSuccessModal(true);
        setDonationForm({
          amount: '', customAmount: '',
          purpose: 'general', message: '', isAnonymous: false,
        });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Donation failed!');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style:    'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getProgressPercent = (raised, goal) => {
    return Math.min(Math.round((raised / goal) * 100), 100);
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Hero Header */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold mb-2">💝 Make a Difference Today</h1>
            <p className="text-orange-100 text-lg">
              100% of your donation goes to verified NGOs
            </p>
          </div>

          {/* Impact Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto mb-6">
            {[
              { emoji: '💰', number: '₹12L+', label: 'Raised'    },
              { emoji: '🏢', number: '50+',   label: 'NGOs'      },
              { emoji: '❤️',  number: '1200+', label: 'Donors'   },
            ].map((stat) => (
              <div key={stat.label} className="bg-white/20 rounded-xl p-3 text-center">
                <p className="text-xl">{stat.emoji}</p>
                <p className="text-xl font-bold">{stat.number}</p>
                <p className="text-orange-100 text-xs">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Search */}
          <div className="max-w-md mx-auto">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-300">🔍</span>
              <input
                type="text"
                placeholder="Search NGO or city..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-3 bg-white/20 backdrop-blur rounded-xl border border-white/30 text-white placeholder-orange-200 focus:outline-none focus:bg-white/30 transition-all text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">

        {/* Category Filter */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-3 mb-6">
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

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-gray-500 text-sm">
            Showing <span className="font-semibold text-gray-800">{filteredNGOs.length}</span> NGOs
          </p>
          <Link
            href="/my-donations"
            className="text-sm text-orange-500 font-semibold hover:text-orange-600 flex items-center gap-1"
          >
            <span>📊</span>
            <span>My Donations</span>
          </Link>
        </div>

        {/* NGO Grid */}
        {filteredNGOs.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No NGOs Found</h3>
            <p className="text-gray-500">Try a different search or category</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredNGOs.map((ngo) => {
              const progress = getProgressPercent(ngo.totalRaised, ngo.goal);
              return (
                <div
                  key={ngo._id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 group"
                >
                  {/* NGO Card Header */}
                  <div className="bg-gradient-to-r from-orange-400 to-orange-500 p-5 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-3xl shadow-md">
                        {ngo.emoji}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-lg leading-tight">{ngo.name}</h3>
                        <p className="text-orange-100 text-xs mt-0.5 capitalize">
                          {ngo.ngoDetails.category} • {ngo.location.city}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-5">
                    {/* Description */}
                    <p className="text-gray-500 text-sm leading-relaxed mb-4 line-clamp-2">
                      {ngo.ngoDetails.description}
                    </p>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                        <span>Raised: <span className="font-bold text-gray-800">{formatCurrency(ngo.totalRaised)}</span></span>
                        <span>Goal: {formatCurrency(ngo.goal)}</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2.5">
                        <div
                          className="bg-gradient-to-r from-orange-400 to-orange-600 h-2.5 rounded-full transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <p className="text-xs text-orange-500 font-semibold mt-1">{progress}% of goal reached</p>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-4 text-xs text-gray-400 mb-4">
                      <span>❤️ {ngo.stats.totalDonations} donors</span>
                      <span>📍 {ngo.location.state}</span>
                      <span className="ml-auto bg-green-100 text-green-600 px-2 py-0.5 rounded-full font-semibold">
                        ✓ Verified
                      </span>
                    </div>

                    {/* Donate Button */}
                    <button
                      onClick={() => handleDonateClick(ngo)}
                      className="w-full bg-orange-500 text-white py-3 rounded-xl font-bold hover:bg-orange-600 transition-all duration-200 cursor-pointer shadow-md hover:shadow-lg active:scale-95 flex items-center justify-center gap-2"
                    >
                      <span>💝</span>
                      <span>Donate Now</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ─── Donation Modal ─── */}
      {donationModal && selectedNGO && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDonationModal(false)} />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md z-10 overflow-hidden max-h-[90vh] overflow-y-auto">

            {/* Modal Header */}
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-5 text-white">
              <button
                onClick={() => setDonationModal(false)}
                className="absolute top-4 right-4 text-white/70 hover:text-white cursor-pointer text-xl"
              >
                ✕
              </button>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-2xl">
                  {selectedNGO.emoji}
                </div>
                <div>
                  <p className="font-bold text-lg">{selectedNGO.name}</p>
                  <p className="text-orange-100 text-xs">{selectedNGO.location.city}, {selectedNGO.location.state}</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">

              {/* Amount Selection */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">
                  Select Amount <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {quickAmounts.map((amt) => (
                    <button
                      key={amt}
                      onClick={() => setDonationForm(prev => ({ ...prev, amount: amt.toString(), customAmount: '' }))}
                      className={cn(
                        'py-2.5 rounded-xl text-sm font-bold transition-all duration-200 cursor-pointer border-2',
                        donationForm.amount === amt.toString()
                          ? 'bg-orange-500 text-white border-orange-500 shadow-md'
                          : 'border-gray-200 text-gray-700 hover:border-orange-400 hover:text-orange-500'
                      )}
                    >
                      ₹{amt.toLocaleString('en-IN')}
                    </button>
                  ))}
                </div>

                {/* Custom Amount */}
                <button
                  onClick={() => setDonationForm(prev => ({ ...prev, amount: 'custom' }))}
                  className={cn(
                    'w-full py-2.5 rounded-xl text-sm font-semibold border-2 transition-all cursor-pointer mb-2',
                    donationForm.amount === 'custom'
                      ? 'border-orange-500 bg-orange-50 text-orange-600'
                      : 'border-dashed border-gray-300 text-gray-500 hover:border-orange-400'
                  )}
                >
                  ✏️ Enter Custom Amount
                </button>

                {donationForm.amount === 'custom' && (
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-bold">₹</span>
                    <input
                      type="number"
                      placeholder="Enter amount..."
                      value={donationForm.customAmount}
                      onChange={(e) => setDonationForm(prev => ({ ...prev, customAmount: e.target.value }))}
                      className="w-full pl-8 pr-4 py-3 rounded-xl border-2 border-orange-400 bg-orange-50 focus:outline-none focus:border-orange-500 text-gray-800 font-bold text-lg"
                      min="1"
                      max="100000"
                      autoFocus
                    />
                  </div>
                )}
              </div>

              {/* Purpose */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Donation Purpose</label>
                <select
                  value={donationForm.purpose}
                  onChange={(e) => setDonationForm(prev => ({ ...prev, purpose: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 focus:outline-none focus:border-orange-400 text-sm"
                >
                  {[
                    { value: 'general',   label: '🌐 General Purpose'  },
                    { value: 'food',      label: '🍱 Food & Nutrition'  },
                    { value: 'medical',   label: '🏥 Medical Help'      },
                    { value: 'education', label: '📚 Education'         },
                    { value: 'shelter',   label: '🏠 Shelter'           },
                    { value: 'disaster',  label: '🌊 Disaster Relief'   },
                    { value: 'children',  label: '👶 Child Welfare'     },
                    { value: 'elderly',   label: '👴 Elderly Care'      },
                  ].map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>

              {/* Message */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Message (Optional)
                </label>
                <textarea
                  placeholder="Write a message of support..."
                  value={donationForm.message}
                  onChange={(e) => setDonationForm(prev => ({ ...prev, message: e.target.value }))}
                  rows={3}
                  maxLength={500}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all text-sm resize-none"
                />
              </div>

              {/* Anonymous Toggle */}
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div>
                  <p className="text-sm font-semibold text-gray-700">Donate Anonymously</p>
                  <p className="text-xs text-gray-400">Your name won't be shown</p>
                </div>
                <button
                  onClick={() => setDonationForm(prev => ({ ...prev, isAnonymous: !prev.isAnonymous }))}
                  className={cn(
                    'w-12 h-6 rounded-full transition-all duration-300 cursor-pointer relative',
                    donationForm.isAnonymous ? 'bg-orange-500' : 'bg-gray-300'
                  )}
                >
                  <span className={cn(
                    'absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-300',
                    donationForm.isAnonymous ? 'left-6' : 'left-0.5'
                  )} />
                </button>
              </div>

              {/* Donation Summary */}
              {getFinalAmount() > 0 && (
                <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
                  <p className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">
                    Donation Summary
                  </p>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Your Donation</span>
                      <span className="font-bold text-gray-800">{formatCurrency(getFinalAmount())}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Platform Fee (10%)</span>
                      <span className="text-gray-500">- {formatCurrency(Math.round(getFinalAmount() * 0.1))}</span>
                    </div>
                    <div className="h-px bg-orange-200 my-1" />
                    <div className="flex justify-between text-sm font-bold">
                      <span className="text-gray-700">NGO Receives</span>
                      <span className="text-green-600">{formatCurrency(getFinalAmount() - Math.round(getFinalAmount() * 0.1))}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Pay Button */}
              <button
                onClick={handleDonate}
                disabled={loading || getFinalAmount() < 1}
                className="w-full py-4 bg-green-500 text-white rounded-xl font-bold text-lg hover:bg-green-600 transition-all cursor-pointer shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <span>💝</span>
                    <span>Donate {getFinalAmount() > 0 ? formatCurrency(getFinalAmount()) : 'Now'}</span>
                  </>
                )}
              </button>

              <p className="text-center text-xs text-gray-400">
                🔒 Secure Payment • 100% goes to NGO
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ─── Success Modal ─── */}
      {successModal && lastDonation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm z-10 overflow-hidden">

            {/* Success Animation */}
            <div className="bg-gradient-to-br from-green-400 to-green-600 p-8 text-white text-center">
              <div className="text-7xl mb-3 animate-bounce">🎉</div>
              <h2 className="text-2xl font-bold mb-1">Thank You!</h2>
              <p className="text-green-100">Your donation was successful</p>
            </div>

            <div className="p-6">
              {/* Receipt */}
              <div className="bg-gray-50 rounded-2xl p-4 mb-5 space-y-2">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">
                  Donation Receipt
                </p>
                <ReceiptRow label="Amount Donated"   value={formatCurrency(lastDonation.amount)}    bold />
                <ReceiptRow label="Donated To"       value={lastDonation.ngoName}                          />
                <ReceiptRow label="Receipt No."      value={lastDonation.receiptNumber || 'Generating...'} />
                <ReceiptRow label="Payment Status"   value="✅ Successful"                          bold />
                <ReceiptRow
                  label="Date"
                  value={new Date().toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'long', year: 'numeric'
                  })}
                />
              </div>

              {/* Impact Message */}
              <div className="bg-orange-50 rounded-xl p-4 mb-5 text-center">
                <p className="text-orange-600 text-sm font-medium">
                  🌟 Your donation of {formatCurrency(lastDonation.amount)} will
                  help change someone's life today!
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <button
                  onClick={() => {
                    setSuccessModal(false);
                    router.push('/my-donations');
                  }}
                  className="w-full py-3 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600 transition-colors cursor-pointer"
                >
                  View My Donations 📊
                </button>
                <button
                  onClick={() => setSuccessModal(false)}
                  className="w-full py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors cursor-pointer"
                >
                  Donate Again 💝
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ReceiptRow({ label, value, bold }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-gray-100 last:border-0">
      <span className="text-xs text-gray-500">{label}</span>
      <span className={cn('text-xs text-gray-800', bold && 'font-bold')}>{value}</span>
    </div>
  );
}