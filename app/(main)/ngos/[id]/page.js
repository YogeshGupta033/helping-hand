'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';

// Same dummy data
const ngoData = {
  ngo1: {
    id: 'ngo1', name: 'Care Foundation', category: 'education', emoji: '📚',
    description: 'Providing quality education to underprivileged children across India. We believe every child deserves access to education regardless of their economic background. Our programs include free schools, scholarships, and digital literacy.',
    location: { city: 'Mumbai', state: 'Maharashtra', address: '123, NGO Street, Andheri West' },
    stats: { donors: 245, raised: 125000, helped: 1200, volunteers: 89 },
    goal: 200000, verified: true, founded: '2015',
    phone: '+91 98765 43210', email: 'info@carefoundation.org', website: 'carefoundation.org',
    team: [
      { name: 'Rajesh Kumar',  role: 'Founder & CEO',   emoji: '👨' },
      { name: 'Priya Sharma',  role: 'Program Director', emoji: '👩' },
      { name: 'Amit Patel',    role: 'Finance Head',     emoji: '👨' },
    ],
    campaigns: [
      { title: 'Books for 500 Children',    raised: 45000, goal: 50000,  emoji: '📚' },
      { title: 'Digital Classroom Setup',   raised: 30000, goal: 80000,  emoji: '💻' },
      { title: 'Teacher Training Program',  raised: 50000, goal: 70000,  emoji: '👩‍🏫' },
    ],
    updates: [
      { date: 'Dec 20, 2024', text: 'Distributed books to 200 students in Dharavi school! 📚', emoji: '🎉' },
      { date: 'Dec 15, 2024', text: 'New digital classroom inaugurated in Kurla. 50 computers donated!', emoji: '💻' },
      { date: 'Dec 1, 2024',  text: 'Completed teacher training for 30 government school teachers.', emoji: '👩‍🏫' },
    ],
  },
  ngo2: {
    id: 'ngo2', name: 'Hope Medical Trust', category: 'health', emoji: '🏥',
    description: 'Free medical camps and medicines for rural communities.',
    location: { city: 'Delhi', state: 'Delhi', address: '45, Health Lane, Karol Bagh' },
    stats: { donors: 189, raised: 89000, helped: 3400, volunteers: 45 },
    goal: 150000, verified: true, founded: '2018',
    phone: '+91 87654 32109', email: 'contact@hopetrust.org', website: 'hopetrust.org',
    team: [
      { name: 'Dr. Sunita Rao', role: 'Medical Director', emoji: '👩‍⚕️' },
      { name: 'Vikram Singh',   role: 'Operations Head',  emoji: '👨' },
    ],
    campaigns: [
      { title: 'Free Eye Camp',        raised: 25000, goal: 30000, emoji: '👁️' },
      { title: 'Medicine Distribution', raised: 40000, goal: 50000, emoji: '💊' },
    ],
    updates: [
      { date: 'Dec 18, 2024', text: 'Conducted free eye camp for 300 patients.', emoji: '👁️' },
    ],
  },
};

export default function NGODetailPage() {
  const { id }   = useParams();
  const router   = useRouter();
  const [activeTab, setActiveTab] = useState('about');

  const ngo = ngoData[id];

  if (!ngo) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🏢</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">NGO Not Found</h2>
          <Link href="/ngos" className="text-orange-500 font-semibold hover:text-orange-600">
            ← Back to NGOs
          </Link>
        </div>
      </div>
    );
  }

  const progress = Math.min(
    Math.round((ngo.stats.raised / ngo.goal) * 100), 100
  );

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', maximumFractionDigits: 0,
    }).format(amount);
  };

  const tabs = [
    { id: 'about',     label: 'About',     emoji: '📋' },
    { id: 'campaigns', label: 'Campaigns', emoji: '🎯' },
    { id: 'updates',   label: 'Updates',   emoji: '📢' },
    { id: 'team',      label: 'Team',      emoji: '👥' },
  ];

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <div className="bg-white shadow-sm">

        {/* Cover */}
        <div className="h-40 bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 relative">
          <div className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px)',
              backgroundSize: '25px 25px',
            }}
          />
          <Link
            href="/ngos"
            className="absolute top-4 left-4 bg-white/20 text-white px-3 py-1.5 rounded-xl text-sm font-medium hover:bg-white/30 transition-colors"
          >
            ← Back
          </Link>
        </div>

        {/* NGO Info */}
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-end gap-4 -mt-12 mb-4 flex-wrap">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-5xl border-4 border-white shadow-xl flex-shrink-0">
              {ngo.emoji}
            </div>
            <div className="flex-1 pb-2">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-gray-800">{ngo.name}</h1>
                {ngo.verified && (
                  <span className="bg-blue-100 text-blue-600 text-xs px-2 py-1 rounded-full font-bold">
                    ✓ Verified NGO
                  </span>
                )}
              </div>
              <p className="text-gray-500 text-sm capitalize mt-0.5">
                {ngo.category} • {ngo.location.city}, {ngo.location.state} • Est. {ngo.founded}
              </p>
            </div>

            {/* Donate Button */}
            <div className="pb-2 flex gap-2">
              <Link
                href={`/donate?ngo=${ngo.id}`}
                className="bg-orange-500 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-orange-600 transition-colors shadow-md"
              >
                💝 Donate Now
              </Link>
              <button className="border-2 border-orange-500 text-orange-500 px-4 py-2.5 rounded-xl font-bold hover:bg-orange-50 transition-colors cursor-pointer">
                Follow
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-3 pb-4 border-b border-gray-100">
            {[
              { emoji: '❤️',  label: 'Donors',     value: ngo.stats.donors    },
              { emoji: '💰', label: 'Raised',     value: formatCurrency(ngo.stats.raised) },
              { emoji: '🤝', label: 'Helped',     value: `${ngo.stats.helped}+`           },
              { emoji: '🧑‍🤝‍🧑', label: 'Volunteers', value: ngo.stats.volunteers  },
            ].map((stat) => (
              <div key={stat.label} className="text-center py-2">
                <p className="text-xl">{stat.emoji}</p>
                <p className="font-bold text-gray-800 text-sm">{stat.value}</p>
                <p className="text-xs text-gray-400">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 py-2 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer whitespace-nowrap',
                  activeTab === tab.id
                    ? 'bg-orange-500 text-white'
                    : 'text-gray-500 hover:bg-orange-50 hover:text-orange-500'
                )}
              >
                <span>{tab.emoji}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">

        {/* About Tab */}
        {activeTab === 'about' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            {/* Description */}
            <div className="md:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <span>📋</span> About Us
              </h3>
              <p className="text-gray-600 leading-relaxed text-sm">{ngo.description}</p>

              {/* Fundraising Progress */}
              <div className="mt-5 p-4 bg-orange-50 rounded-xl border border-orange-200">
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-bold text-orange-700">
                    {formatCurrency(ngo.stats.raised)} raised
                  </span>
                  <span className="text-gray-500">
                    Goal: {formatCurrency(ngo.goal)}
                  </span>
                </div>
                <div className="w-full bg-orange-100 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-orange-400 to-orange-600 h-3 rounded-full"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-sm text-orange-600 font-semibold mt-1">
                  {progress}% of fundraising goal reached!
                </p>
              </div>
            </div>

            {/* Contact Info */}
            <div className="space-y-3">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <span>📞</span> Contact
                </h3>
                <div className="space-y-2.5 text-sm">
                  {[
                    { emoji: '📱', value: ngo.phone   },
                    { emoji: '📧', value: ngo.email   },
                    { emoji: '🌐', value: ngo.website },
                    { emoji: '📍', value: `${ngo.location.city}, ${ngo.location.state}` },
                  ].map((item) => (
                    <div key={item.emoji} className="flex items-start gap-2">
                      <span>{item.emoji}</span>
                      <span className="text-gray-600 break-all">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Donate */}
              <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-4 text-white">
                <p className="font-bold mb-1">Support This NGO 💝</p>
                <p className="text-orange-100 text-xs mb-3">
                  Your donation helps {ngo.stats.helped}+ people
                </p>
                <Link
                  href={`/donate?ngo=${ngo.id}`}
                  className="block w-full bg-white text-orange-500 py-2 rounded-xl font-bold text-sm text-center hover:bg-orange-50 transition-colors"
                >
                  Donate Now →
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Campaigns Tab */}
        {activeTab === 'campaigns' && (
          <div className="space-y-4">
            {ngo.campaigns?.map((campaign, i) => {
              const pct = Math.min(Math.round((campaign.raised / campaign.goal) * 100), 100);
              return (
                <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-3xl">{campaign.emoji}</span>
                    <div>
                      <h3 className="font-bold text-gray-800">{campaign.title}</h3>
                      <p className="text-xs text-gray-400">Active Campaign</p>
                    </div>
                    <span className="ml-auto bg-green-100 text-green-600 text-xs px-2 py-1 rounded-full font-semibold">
                      Active
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5 mb-2">
                    <div
                      className="bg-gradient-to-r from-orange-400 to-orange-600 h-2.5 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="font-bold text-orange-600">
                      {formatCurrency(campaign.raised)} raised
                    </span>
                    <span className="text-gray-400">
                      of {formatCurrency(campaign.goal)} • {pct}%
                    </span>
                  </div>
                  <Link
                    href={`/donate?ngo=${ngo.id}`}
                    className="mt-3 block w-full bg-orange-500 text-white py-2.5 rounded-xl font-bold text-sm text-center hover:bg-orange-600 transition-colors"
                  >
                    Support This Campaign 💝
                  </Link>
                </div>
              );
            })}
          </div>
        )}

        {/* Updates Tab */}
        {activeTab === 'updates' && (
          <div className="space-y-4">
            {ngo.updates?.map((update, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <div className="flex items-start gap-3">
                  <span className="text-3xl flex-shrink-0">{update.emoji}</span>
                  <div>
                    <p className="text-gray-700 text-sm leading-relaxed">{update.text}</p>
                    <p className="text-xs text-gray-400 mt-2">📅 {update.date}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Team Tab */}
        {activeTab === 'team' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {ngo.team?.map((member, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-3xl mx-auto mb-3 shadow-md">
                  {member.emoji}
                </div>
                <h3 className="font-bold text-gray-800">{member.name}</h3>
                <p className="text-sm text-orange-500 font-medium mt-0.5">{member.role}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}