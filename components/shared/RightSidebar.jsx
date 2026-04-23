'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';

const nearbyNGOs = [
  { id: 1, name: 'Care Foundation', category: 'Education',   emoji: '📚', location: 'Mumbai',    verified: true  },
  { id: 2, name: 'Hope Trust',       category: 'Health',      emoji: '🏥', location: 'Delhi',     verified: true  },
  { id: 3, name: 'Green Earth NGO',  category: 'Environment', emoji: '🌱', location: 'Bangalore', verified: false },
];

const upcomingEvents = [
  { id: 1, title: 'Food Distribution Drive', date: 'Dec 25, 2024', emoji: '🍱', location: 'Mumbai',    attendees: 45  },
  { id: 2, title: 'Free Medical Camp',        date: 'Dec 28, 2024', emoji: '🏥', location: 'Delhi',     attendees: 120 },
  { id: 3, title: 'Clothes Donation Drive',   date: 'Jan 1, 2025',  emoji: '👕', location: 'Pune',      attendees: 30  },
];

const activeRequests = [
  { id: 1, title: 'Need food for family',  location: 'Mumbai, MH', urgency: 'high',   time: '2 min ago'  },
  { id: 2, title: 'Medical help needed',   location: 'Delhi, DL',  urgency: 'high',   time: '15 min ago' },
  { id: 3, title: 'Shelter for tonight',   location: 'Pune, MH',   urgency: 'medium', time: '1 hr ago'   },
];

const urgencyConfig = {
  high:   { color: 'bg-red-100 text-red-600',      label: 'Urgent' },
  medium: { color: 'bg-yellow-100 text-yellow-600', label: 'Medium' },
  low:    { color: 'bg-green-100 text-green-600',   label: 'Low'    },
};

export default function RightSidebar() {
  return (
    <div className="space-y-4">

      {/* Active Help Requests */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2">
            <span>🆘</span> Active Requests
          </h3>
          <Link href="/help-requests" className="text-xs text-orange-500 hover:text-orange-600 font-medium transition-colors">
            See all
          </Link>
        </div>
        <div className="space-y-2">
          {activeRequests.map((req) => {
            const config = urgencyConfig[req.urgency] || urgencyConfig.medium;
            return (
              <div key={req.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl hover:bg-orange-50 transition-colors duration-200 cursor-pointer group" onClick={() => {
                // TODO: Navigate to request detail
                console.log('Navigate to request:', req.id);
              }}>
                <span className="text-xl mt-0.5">🆘</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate group-hover:text-orange-600 transition-colors">
                    {req.title}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">📍 {req.location}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', config.color)}>
                      {config.label}
                    </span>
                    <span className="text-xs text-gray-400">{req.time}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top NGOs */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2">
            <span>🏢</span> Top NGOs
          </h3>
          <Link href="/ngos" className="text-xs text-orange-500 hover:text-orange-600 font-medium transition-colors">
            See all
          </Link>
        </div>
        <div className="space-y-2">
          {nearbyNGOs.map((ngo) => (
            <div key={ngo.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-orange-50 transition-colors duration-200 cursor-pointer group">
              <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-xl flex-shrink-0">
                {ngo.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <p className="text-sm font-medium text-gray-800 truncate group-hover:text-orange-600 transition-colors">
                    {ngo.name}
                  </p>
                  {ngo.verified && <span className="text-blue-500 text-xs">✓</span>}
                </div>
                <p className="text-xs text-gray-500">{ngo.category} • {ngo.location}</p>
              </div>
              <button className="text-xs bg-orange-100 text-orange-600 px-2 py-1 rounded-lg hover:bg-orange-500 hover:text-white transition-colors duration-200 font-medium cursor-pointer flex-shrink-0" onClick={() => {
                // TODO: Implement follow toggle
                console.log('Follow NGO:', ngo.id);
              }}>
                Follow
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2">
            <span>🎉</span> Upcoming Events
          </h3>
          <Link href="/events" className="text-xs text-orange-500 hover:text-orange-600 font-medium transition-colors">
            See all
          </Link>
        </div>
        <div className="space-y-2">
          {upcomingEvents.map((event) => (
            <div key={event.id} className="flex items-start gap-3 p-2 rounded-xl hover:bg-orange-50 transition-colors duration-200 cursor-pointer group">
              <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-xl flex-shrink-0">
                {event.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 group-hover:text-orange-600 transition-colors truncate">
                  {event.title}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">📅 {event.date}</p>
                <p className="text-xs text-gray-500">📍 {event.location} • 👥 {event.attendees} going</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Donation Banner */}
      <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-4 text-white">
        <div className="text-3xl mb-2">💝</div>
        <h3 className="font-bold text-lg mb-1">Make a Difference!</h3>
        <p className="text-orange-100 text-sm mb-3">
          Your small donation can change someone's life today.
        </p>
        <Link
          href="/donate"
          className="block w-full bg-white text-orange-500 text-center py-2 rounded-xl font-semibold text-sm hover:bg-orange-50 transition-colors duration-200"
        >
          Donate Now 💰
        </Link>
      </div>

    </div>
  );
}