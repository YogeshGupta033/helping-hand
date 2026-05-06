'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import axios from 'axios';
import { cn } from '@/lib/utils';

const categories = [
  { id: 'clothes',     emoji: '👕', label: 'Clothes & Shoes'  },
  { id: 'food',        emoji: '🍱', label: 'Food & Groceries' },
  { id: 'books',       emoji: '📚', label: 'Books & Study'    },
  { id: 'electronics', emoji: '💻', label: 'Electronics'      },
  { id: 'furniture',   emoji: '🪑', label: 'Furniture'        },
  { id: 'toys',        emoji: '🧸', label: 'Toys & Games'     },
  { id: 'medical',     emoji: '💊', label: 'Medical Items'    },
  { id: 'kitchen',     emoji: '🍳', label: 'Kitchen Items'    },
  { id: 'sports',      emoji: '⚽', label: 'Sports & Fitness' },
  { id: 'other',       emoji: '📦', label: 'Other Items'      },
];

const statusConfig = {
  pending:    { label: 'Pending',    color: 'bg-yellow-100 text-yellow-700', emoji: '⏳', dot: 'bg-yellow-400' },
  scheduled:  { label: 'Scheduled', color: 'bg-blue-100   text-blue-700',   emoji: '📅', dot: 'bg-blue-400'   },
  picked_up:  { label: 'Picked Up', color: 'bg-purple-100 text-purple-700', emoji: '🚚', dot: 'bg-purple-400' },
  delivered:  { label: 'Delivered', color: 'bg-green-100  text-green-700',  emoji: '✅', dot: 'bg-green-400'  },
  cancelled:  { label: 'Cancelled', color: 'bg-gray-100   text-gray-500',   emoji: '❌', dot: 'bg-gray-400'   },
};

export default function ItemDonationPage() {
  const { data: session } = useSession();
  const [myDonations, setMyDonations] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [activeTab, setActiveTab]     = useState('browse');

  useEffect(() => {
    if (session) fetchMyDonations();
    else setLoading(false);
  }, [session]);

  const fetchMyDonations = async () => {
    try {
      const response = await axios.get('/api/item-donations?type=my');
      if (response.data.success) {
        setMyDonations(response.data.donations);
      }
    } catch (error) {
      console.error('Failed to fetch donations:', error);
    } finally {
      setLoading(false);
    }
  };

  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60)    return 'Just now';
    if (seconds < 3600)  return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short',
    });
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
        <div className="max-w-5xl mx-auto px-4 py-10">
          <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold mb-1">📦 Item Donation</h1>
              <p className="text-orange-100">
                Donate items you no longer need to those who need them most
              </p>
            </div>
            <Link
              href="/item-donation/create"
              className="bg-white text-orange-500 px-5 py-2.5 rounded-xl font-bold hover:bg-orange-50 transition-colors shadow-md flex items-center gap-2"
            >
              <span>+</span>
              <span>Donate Items</span>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-sm">
            {[
              { emoji: '📦', number: '500+',  label: 'Items Donated' },
              { emoji: '🏢', number: '50+',   label: 'NGOs Receiving' },
              { emoji: '🤝', number: '1200+', label: 'Families Helped' },
            ].map((stat) => (
              <div key={stat.label} className="bg-white/20 rounded-xl p-3 text-center">
                <p className="text-xl">{stat.emoji}</p>
                <p className="font-bold text-lg">{stat.number}</p>
                <p className="text-orange-100 text-xs">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-2 mb-5 flex gap-2">
          {[
            { id: 'browse',    label: 'How It Works',   emoji: '📋' },
            { id: 'my',        label: 'My Donations',   emoji: '📦' },
            { id: 'categories',label: 'What We Accept', emoji: '✅' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer',
                activeTab === tab.id
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-gray-500 hover:bg-orange-50 hover:text-orange-500'
              )}
            >
              <span>{tab.emoji}</span>
              <span className="hidden sm:block">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* How It Works */}
        {activeTab === 'browse' && (
          <div className="space-y-4">

            {/* Steps */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6 text-center">
                How Item Donation Works 🤝
              </h2>
              <div className="space-y-4">
                {[
                  {
                    step: '1',
                    emoji: '📝',
                    title: 'List Your Items',
                    desc: 'Tell us what items you want to donate - clothes, books, electronics, furniture and more!',
                    color: 'bg-orange-50 border-orange-200',
                  },
                  {
                    step: '2',
                    emoji: '📅',
                    title: 'Schedule Pickup',
                    desc: 'Choose a convenient date and time for pickup. Our volunteers will come to your door!',
                    color: 'bg-blue-50 border-blue-200',
                  },
                  {
                    step: '3',
                    emoji: '🚚',
                    title: 'We Pick Up',
                    desc: 'Our verified volunteers collect items from your home at the scheduled time.',
                    color: 'bg-purple-50 border-purple-200',
                  },
                  {
                    step: '4',
                    emoji: '🏢',
                    title: 'Delivered to NGO',
                    desc: 'Items are sorted and delivered to verified NGOs where they are distributed to people in need.',
                    color: 'bg-green-50 border-green-200',
                  },
                  {
                    step: '5',
                    emoji: '🎉',
                    title: 'Track Your Impact',
                    desc: 'Get real-time updates about your donation and see the impact you created!',
                    color: 'bg-yellow-50 border-yellow-200',
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className={cn(
                      'flex items-start gap-4 p-4 rounded-xl border',
                      item.color
                    )}
                  >
                    <div className="w-10 h-10 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold text-lg flex-shrink-0 shadow-md">
                      {item.step}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-2xl">{item.emoji}</span>
                        <h3 className="font-bold text-gray-800">{item.title}</h3>
                      </div>
                      <p className="text-gray-500 text-sm leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <Link
                href="/item-donation/create"
                className="mt-6 block w-full bg-orange-500 text-white py-4 rounded-xl font-bold text-lg text-center hover:bg-orange-600 transition-colors shadow-md"
              >
                Start Donating Items 📦
              </Link>
            </div>

            {/* Impact Banner */}
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-6 text-white">
              <div className="text-4xl mb-3 text-center">🌟</div>
              <h3 className="text-xl font-bold text-center mb-2">
                Your items can change lives!
              </h3>
              <p className="text-orange-100 text-sm text-center leading-relaxed mb-4">
                One bag of clothes can dress a family of 4.
                One set of books can educate a child for a year.
                Don't let good things go to waste!
              </p>
              <Link
                href="/item-donation/create"
                className="block w-full bg-white text-orange-500 py-3 rounded-xl font-bold text-center hover:bg-orange-50 transition-colors"
              >
                Donate Now 📦
              </Link>
            </div>
          </div>
        )}

        {/* My Donations */}
        {activeTab === 'my' && (
          <div>
            {!session ? (
              <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
                <div className="text-5xl mb-4">📦</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Login Required</h3>
                <p className="text-gray-500 mb-5">Login to see your item donations</p>
                <Link
                  href="/login"
                  className="inline-block bg-orange-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-orange-600 transition-colors"
                >
                  Login Now
                </Link>
              </div>
            ) : loading ? (
              <div className="space-y-4">
                {[1, 2].map(i => (
                  <div key={i} className="bg-white rounded-2xl p-5 animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-1/2 mb-3" />
                    <div className="h-3 bg-gray-200 rounded mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-3/4" />
                  </div>
                ))}
              </div>
            ) : myDonations.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
                <div className="text-5xl mb-4">📦</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  No Item Donations Yet
                </h3>
                <p className="text-gray-500 mb-5 text-sm">
                  Start donating items you no longer need!
                </p>
                <Link
                  href="/item-donation/create"
                  className="inline-block bg-orange-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-orange-600 transition-colors"
                >
                  Donate Items 📦
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Summary */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Total',     count: myDonations.length,                                    color: 'bg-orange-50 text-orange-600' },
                    { label: 'Pending',   count: myDonations.filter(d => d.status === 'pending').length, color: 'bg-yellow-50 text-yellow-600' },
                    { label: 'Delivered', count: myDonations.filter(d => d.status === 'delivered').length, color: 'bg-green-50 text-green-600'  },
                  ].map((stat) => (
                    <div key={stat.label} className={cn('rounded-2xl p-4 text-center', stat.color)}>
                      <p className="text-2xl font-bold">{stat.count}</p>
                      <p className="text-sm font-medium">{stat.label}</p>
                    </div>
                  ))}
                </div>

                {/* Donation Cards */}
                {myDonations.map((donation) => {
                  const statusInfo = statusConfig[donation.status] || statusConfig.pending;
                  return (
                    <div
                      key={donation._id}
                      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
                    >
                      {/* Card Header */}
                      <div className="px-5 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={cn('w-2 h-2 rounded-full', statusInfo.dot)} />
                          <span className={cn('text-xs px-2.5 py-1 rounded-full font-semibold', statusInfo.color)}>
                            {statusInfo.emoji} {statusInfo.label}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 font-mono">
                          {donation.trackingCode}
                        </p>
                      </div>

                      <div className="p-5">
                        {/* Items */}
                        <div className="flex flex-wrap gap-2 mb-3">
                          {donation.items.map((item, i) => (
                            <span
                              key={i}
                              className="bg-orange-50 text-orange-700 text-xs px-3 py-1.5 rounded-full font-medium flex items-center gap-1"
                            >
                              <span>📦</span>
                              <span>{item.quantity}x {item.name}</span>
                            </span>
                          ))}
                        </div>

                        {/* Details */}
                        <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                          <span>📍 {donation.pickupAddress?.city}, {donation.pickupAddress?.state}</span>
                          <span>🕒 {timeAgo(donation.createdAt)}</span>
                          {donation.ngoName && (
                            <span>🏢 {donation.ngoName}</span>
                          )}
                        </div>

                        {/* Admin Note */}
                        {donation.adminNote && (
                          <div className="mt-3 p-3 bg-blue-50 rounded-xl">
                            <p className="text-xs text-blue-700">
                              📌 {donation.adminNote}
                            </p>
                          </div>
                        )}

                        {/* Progress Timeline */}
                        <div className="mt-4 pt-3 border-t border-gray-100">
                          <div className="flex items-center gap-1">
                            {['pending', 'scheduled', 'picked_up', 'delivered'].map((s, i, arr) => {
                              const statusOrder  = ['pending', 'scheduled', 'picked_up', 'delivered'];
                              const currentIndex = statusOrder.indexOf(donation.status);
                              const stepIndex    = statusOrder.indexOf(s);
                              const isDone       = stepIndex <= currentIndex;
                              const labels       = ['Submitted', 'Scheduled', 'Picked Up', 'Delivered'];
                              return (
                                <div key={s} className="flex items-center flex-1">
                                  <div className={cn(
                                    'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0',
                                    isDone ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'
                                  )}>
                                    {isDone ? '✓' : i + 1}
                                  </div>
                                  <div className="ml-1 hidden sm:block">
                                    <p className={cn(
                                      'text-xs font-medium',
                                      isDone ? 'text-green-600' : 'text-gray-400'
                                    )}>
                                      {labels[i]}
                                    </p>
                                  </div>
                                  {i < arr.length - 1 && (
                                    <div className={cn(
                                      'flex-1 h-0.5 mx-1',
                                      stepIndex < currentIndex ? 'bg-green-400' : 'bg-gray-200'
                                    )} />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* What We Accept */}
        {activeTab === 'categories' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h2 className="text-xl font-bold text-gray-800 mb-5 text-center">
                What Items Can You Donate? ✅
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="p-4 bg-orange-50 rounded-xl border border-orange-100 flex items-center gap-3"
                  >
                    <span className="text-3xl">{cat.emoji}</span>
                    <div>
                      <p className="font-semibold text-gray-800 text-sm">{cat.label}</p>
                      <p className="text-xs text-gray-400">In good condition</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Do's and Don'ts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-green-50 rounded-2xl p-5 border border-green-200">
                <h3 className="font-bold text-green-700 mb-3 flex items-center gap-2">
                  <span>✅</span> We Accept
                </h3>
                <ul className="space-y-2">
                  {[
                    'Clean, wearable clothes',
                    'Working electronics',
                    'Sealed food packages',
                    'Books in readable condition',
                    'Usable furniture',
                    'Toys without missing parts',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-green-700">
                      <span className="text-green-500">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-red-50 rounded-2xl p-5 border border-red-200">
                <h3 className="font-bold text-red-700 mb-3 flex items-center gap-2">
                  <span>❌</span> We Don't Accept
                </h3>
                <ul className="space-y-2">
                  {[
                    'Torn or heavily stained clothes',
                    'Broken electronics',
                    'Expired food items',
                    'Damaged books',
                    'Broken furniture',
                    'Dangerous or hazardous items',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-red-600">
                      <span className="text-red-400">✗</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <Link
              href="/item-donation/create"
              className="block w-full bg-orange-500 text-white py-4 rounded-xl font-bold text-lg text-center hover:bg-orange-600 transition-colors shadow-md"
            >
              Start Donation Process 📦
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}