'use client';

import { useState } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const categories = [
  { id: 'all',         emoji: '🌐', label: 'All'         },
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

const dummyNGOs = [
  {
    id: 'ngo1',
    name: 'Care Foundation',
    ngoName: 'Care Foundation',
    category: 'education',
    emoji: '📚',
    description: 'Providing quality education to underprivileged children across India. We believe every child deserves access to education.',
    location: { city: 'Mumbai', state: 'Maharashtra' },
    stats: { donors: 245, raised: 125000, helped: 1200 },
    goal: 200000,
    verified: true,
    founded: '2015',
    phone: '+91 98765 43210',
    email: 'info@carefoundation.org',
    website: 'carefoundation.org',
  },
  {
    id: 'ngo2',
    name: 'Hope Medical Trust',
    ngoName: 'Hope Medical Trust',
    category: 'health',
    emoji: '🏥',
    description: 'Free medical camps and medicines for rural communities. Our doctors volunteer to provide healthcare to those who cannot afford it.',
    location: { city: 'Delhi', state: 'Delhi' },
    stats: { donors: 189, raised: 89000, helped: 3400 },
    goal: 150000,
    verified: true,
    founded: '2018',
    phone: '+91 87654 32109',
    email: 'contact@hopetrust.org',
    website: 'hopetrust.org',
  },
  {
    id: 'ngo3',
    name: 'Green Earth Foundation',
    ngoName: 'Green Earth Foundation',
    category: 'environment',
    emoji: '🌱',
    description: 'Planting trees and cleaning rivers for a sustainable future. Join us in making India green again!',
    location: { city: 'Bangalore', state: 'Karnataka' },
    stats: { donors: 312, raised: 67000, helped: 500 },
    goal: 100000,
    verified: true,
    founded: '2019',
    phone: '+91 76543 21098',
    email: 'hello@greenearth.org',
    website: 'greenearth.org',
  },
  {
    id: 'ngo4',
    name: 'Bal Shakti Trust',
    ngoName: 'Bal Shakti Trust',
    category: 'children',
    emoji: '👶',
    description: 'Rescuing and rehabilitating street children. We provide shelter, food, education and love to every child in need.',
    location: { city: 'Pune', state: 'Maharashtra' },
    stats: { donors: 156, raised: 45000, helped: 678 },
    goal: 80000,
    verified: false,
    founded: '2020',
    phone: '+91 65432 10987',
    email: 'help@balshakti.org',
    website: 'balshakti.org',
  },
  {
    id: 'ngo5',
    name: 'Annadaata Food Bank',
    ngoName: 'Annadaata Food Bank',
    category: 'food',
    emoji: '🍱',
    description: 'Feeding hungry families with daily nutritious meals. No one should sleep hungry in India.',
    location: { city: 'Chennai', state: 'Tamil Nadu' },
    stats: { donors: 421, raised: 198000, helped: 8900 },
    goal: 250000,
    verified: true,
    founded: '2016',
    phone: '+91 54321 09876',
    email: 'feed@annadaata.org',
    website: 'annadaata.org',
  },
  {
    id: 'ngo6',
    name: 'Shelter India',
    ngoName: 'Shelter India',
    category: 'shelter',
    emoji: '🏠',
    description: 'Building homes for homeless families across rural India. A home is a basic right, not a luxury.',
    location: { city: 'Jaipur', state: 'Rajasthan' },
    stats: { donors: 98, raised: 320000, helped: 234 },
    goal: 500000,
    verified: true,
    founded: '2014',
    phone: '+91 43210 98765',
    email: 'build@shelterindia.org',
    website: 'shelterindia.org',
  },
  {
    id: 'ngo7',
    name: 'Women Empower Trust',
    ngoName: 'Women Empower Trust',
    category: 'women',
    emoji: '👩',
    description: 'Empowering women through education, skill training and financial independence programs.',
    location: { city: 'Hyderabad', state: 'Telangana' },
    stats: { donors: 203, raised: 78000, helped: 1560 },
    goal: 120000,
    verified: true,
    founded: '2017',
    phone: '+91 32109 87654',
    email: 'empower@wetrust.org',
    website: 'wetrust.org',
  },
  {
    id: 'ngo8',
    name: 'Elder Care India',
    ngoName: 'Elder Care India',
    category: 'elderly',
    emoji: '👴',
    description: 'Taking care of abandoned elderly citizens. Every senior citizen deserves dignity and love.',
    location: { city: 'Kolkata', state: 'West Bengal' },
    stats: { donors: 134, raised: 56000, helped: 445 },
    goal: 90000,
    verified: false,
    founded: '2021',
    phone: '+91 21098 76543',
    email: 'care@eldercareindia.org',
    website: 'eldercareindia.org',
  },
];

export default function NGOsPage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery]           = useState('');
  const [sortBy, setSortBy]                     = useState('popular');

  const filteredNGOs = dummyNGOs
    .filter(ngo => {
      const matchCat    = selectedCategory === 'all' || ngo.category === selectedCategory;
      const matchSearch = !searchQuery ||
        ngo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ngo.location.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ngo.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'popular')  return b.stats.donors  - a.stats.donors;
      if (sortBy === 'raised')   return b.stats.raised  - a.stats.raised;
      if (sortBy === 'helped')   return b.stats.helped  - a.stats.helped;
      return 0;
    });

  const formatCurrency = (amount) => {
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
    if (amount >= 1000)   return `₹${(amount / 1000).toFixed(1)}K`;
    return `₹${amount}`;
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold mb-2">🏢 NGO Directory</h1>
            <p className="text-orange-100">
              Discover verified NGOs making a difference across India
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-sm mx-auto mb-6">
            {[
              { emoji: '🏢', number: `${dummyNGOs.length}+`, label: 'NGOs' },
              { emoji: '❤️',  number: '2K+',                  label: 'Donors' },
              { emoji: '🤝', number: '15K+',                  label: 'Helped' },
            ].map((stat) => (
              <div key={stat.label} className="bg-white/20 rounded-xl p-3 text-center">
                <p className="text-xl">{stat.emoji}</p>
                <p className="font-bold text-lg">{stat.number}</p>
                <p className="text-orange-100 text-xs">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Search */}
          <div className="max-w-lg mx-auto flex gap-2">
            <div className="flex-1 relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-300">🔍</span>
              <input
                type="text"
                placeholder="Search by name, city, or cause..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-3 bg-white/20 rounded-xl border border-white/30 text-white placeholder-orange-200 focus:outline-none focus:bg-white/30 transition-all text-sm"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-3 bg-white/20 rounded-xl border border-white/30 text-white focus:outline-none text-sm cursor-pointer"
            >
              <option value="popular" className="text-gray-800">Most Popular</option>
              <option value="raised"  className="text-gray-800">Most Raised</option>
              <option value="helped"  className="text-gray-800">Most Helped</option>
            </select>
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
                  'flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all cursor-pointer',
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

        {/* Results */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-gray-500 text-sm">
            Found <span className="font-bold text-gray-800">{filteredNGOs.length}</span> NGOs
          </p>
          <Link
            href="/ngo/register"
            className="text-sm bg-orange-500 text-white px-4 py-2 rounded-xl font-semibold hover:bg-orange-600 transition-colors"
          >
            + Register Your NGO
          </Link>
        </div>

        {/* NGO Grid */}
        {filteredNGOs.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No NGOs Found</h3>
            <p className="text-gray-500">Try different search terms</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredNGOs.map((ngo) => {
              const progress = Math.min(
                Math.round((ngo.stats.raised / ngo.goal) * 100), 100
              );
              return (
                <Link key={ngo.id} href={`/ngos/${ngo.id}`}>
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:border-orange-200 transition-all duration-300 cursor-pointer group h-full">

                    {/* Card Header */}
                    <div className="bg-gradient-to-r from-orange-400 to-orange-600 p-5 relative overflow-hidden">
                      <div className="absolute -top-4 -right-4 w-20 h-20 bg-white/10 rounded-full" />
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-2xl bg-white/25 flex items-center justify-center text-3xl shadow-md flex-shrink-0">
                          {ngo.emoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-white truncate">
                              {ngo.name}
                            </h3>
                            {ngo.verified && (
                              <span className="bg-blue-400 text-white text-xs px-1.5 py-0.5 rounded-full font-bold flex-shrink-0">
                                ✓
                              </span>
                            )}
                          </div>
                          <p className="text-orange-100 text-xs mt-0.5 capitalize">
                            {ngo.category} • {ngo.location.city}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="p-4">
                      {/* Description */}
                      <p className="text-gray-500 text-sm leading-relaxed mb-4 line-clamp-2">
                        {ngo.description}
                      </p>

                      {/* Progress */}
                      <div className="mb-4">
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="text-gray-500">
                            Raised: <span className="font-bold text-gray-800">{formatCurrency(ngo.stats.raised)}</span>
                          </span>
                          <span className="text-gray-400">
                            Goal: {formatCurrency(ngo.goal)}
                          </span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-orange-400 to-orange-600 h-2 rounded-full transition-all"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <p className="text-xs text-orange-500 font-semibold mt-1">
                          {progress}% of goal
                        </p>
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-3 gap-2 mb-4">
                        {[
                          { emoji: '❤️',  label: 'Donors',  value: ngo.stats.donors  },
                          { emoji: '🤝', label: 'Helped',  value: ngo.stats.helped  },
                          { emoji: '📅', label: 'Since',   value: ngo.founded       },
                        ].map((stat) => (
                          <div key={stat.label} className="bg-orange-50 rounded-xl p-2 text-center">
                            <p className="text-base">{stat.emoji}</p>
                            <p className="font-bold text-gray-800 text-sm">{stat.value}</p>
                            <p className="text-xs text-gray-400">{stat.label}</p>
                          </div>
                        ))}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Link
                          href={`/donate?ngo=${ngo.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="flex-1 bg-orange-500 text-white py-2.5 rounded-xl text-sm font-bold text-center hover:bg-orange-600 transition-colors"
                        >
                          💝 Donate
                        </Link>
                        <button className="px-4 py-2.5 border-2 border-orange-500 text-orange-500 rounded-xl text-sm font-bold hover:bg-orange-50 transition-colors cursor-pointer">
                          Follow
                        </button>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}