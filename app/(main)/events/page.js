'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const categories = [
  { id: 'all',             emoji: '🌐', label: 'All Events'      },
  { id: 'food_drive',      emoji: '🍱', label: 'Food Drive'      },
  { id: 'medical_camp',    emoji: '🏥', label: 'Medical Camp'    },
  { id: 'education',       emoji: '📚', label: 'Education'       },
  { id: 'clothes_drive',   emoji: '👕', label: 'Clothes Drive'   },
  { id: 'tree_plantation', emoji: '🌱', label: 'Tree Plantation' },
  { id: 'blood_donation',  emoji: '🩸', label: 'Blood Donation'  },
  { id: 'awareness',       emoji: '📢', label: 'Awareness'       },
  { id: 'fundraiser',      emoji: '💰', label: 'Fundraiser'      },
  { id: 'volunteer_meet',  emoji: '🤝', label: 'Volunteer Meet'  },
  { id: 'other',           emoji: '🎉', label: 'Other'           },
];

const categoryEmojis = {
  food_drive:      '🍱',
  medical_camp:    '🏥',
  education:       '📚',
  clothes_drive:   '👕',
  tree_plantation: '🌱',
  blood_donation:  '🩸',
  awareness:       '📢',
  fundraiser:      '💰',
  volunteer_meet:  '🤝',
  other:           '🎉',
};

export default function EventsPage() {
  const { data: session } = useSession();

  const [events, setEvents]                     = useState([]);
  const [loading, setLoading]                   = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchCity, setSearchCity]             = useState('');
  const [joiningId, setJoiningId]               = useState(null);
  const [pagination, setPagination]             = useState({});

  // ─── Fetch Events from API ─────────────────
  useEffect(() => {
    fetchEvents();
  }, [selectedCategory]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('status', 'upcoming');
      params.set('limit',  '20');
      if (selectedCategory !== 'all') {
        params.set('category', selectedCategory);
      }
      if (searchCity.trim()) {
        params.set('city', searchCity.trim());
      }

      const response = await axios.get(`/api/events?${params}`);
      if (response.data.success) {
        setEvents(response.data.events);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error('Failed to fetch events:', error);
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEvents();
  };

  // ─── Join / Leave Event ────────────────────
  const handleJoin = async (eventId) => {
    if (!session) {
      toast.error('Please login to join events!');
      return;
    }

    const event     = events.find(e => e._id === eventId);
    const isJoined  = event?.attendees?.some(
      a => a.user?._id?.toString() === session?.user?.id ||
           a.user?.toString()      === session?.user?.id
    );

    setJoiningId(eventId);
    try {
      const response = await axios.post(`/api/events/${eventId}`, {
        action: isJoined ? 'leave' : 'join',
      });

      if (response.data.success) {
        toast.success(response.data.message);
        // Refresh events to get updated attendee counts
        fetchEvents();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to join event');
    } finally {
      setJoiningId(null);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      weekday: 'short',
      day:     'numeric',
      month:   'long',
      year:    'numeric',
    });
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    // Convert 24hr to 12hr format
    const [hours, minutes] = timeStr.split(':');
    const h   = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12  = h % 12 || 12;
    return `${h12}:${minutes} ${ampm}`;
  };

  const getDaysUntil = (dateStr) => {
    const diff = new Date(dateStr) - new Date();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    if (days === 0)  return '🔥 Today!';
    if (days === 1)  return '⏰ Tomorrow!';
    if (days < 0)   return 'Past';
    if (days <= 7)  return `🔜 In ${days} days`;
    return `📅 In ${days} days`;
  };

  const isUserJoined = (event) => {
    if (!session?.user?.id) return false;
    return event.attendees?.some(
      a => a.user?._id?.toString() === session.user.id ||
           a.user?.toString()      === session.user.id
    );
  };

  const totalAttendees = events.reduce(
    (sum, e) => sum + (e.currentAttendees || 0), 0
  );

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
        <div className="max-w-5xl mx-auto px-4 py-10">
          <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold mb-1">🎉 Events</h1>
              <p className="text-orange-100">
                Join events & make a difference in your community
              </p>
            </div>
            <Link
              href="/events/create"
              className="bg-white text-orange-500 px-5 py-2.5 rounded-xl font-bold hover:bg-orange-50 transition-colors shadow-md flex items-center gap-2"
            >
              <span>+</span>
              <span>Create Event</span>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-sm mb-6">
            {[
              { emoji: '🎉', number: `${pagination.total || events.length}`, label: 'Events'     },
              { emoji: '👥', number: `${totalAttendees}+`,                   label: 'Attendees'  },
              { emoji: '🏢', number: '20+',                                  label: 'Organizers' },
            ].map((stat) => (
              <div key={stat.label} className="bg-white/20 rounded-xl p-3 text-center">
                <p className="text-xl">{stat.emoji}</p>
                <p className="font-bold text-lg">{stat.number}</p>
                <p className="text-orange-100 text-xs">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Search */}
          <form onSubmit={handleSearch} className="max-w-sm flex gap-2">
            <div className="flex-1 relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-300">📍</span>
              <input
                type="text"
                placeholder="Search by city..."
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-white/20 rounded-xl border border-white/30 text-white placeholder-orange-200 focus:outline-none focus:bg-white/30 transition-all text-sm"
              />
            </div>
            <button
              type="submit"
              className="bg-white text-orange-500 px-4 py-2.5 rounded-xl font-semibold hover:bg-orange-50 transition-colors cursor-pointer text-sm"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">

        {/* Category Filter */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-3 mb-5">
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

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-gray-500 text-sm">
            <span className="font-bold text-gray-800">{events.length}</span> upcoming events
          </p>
          {session && (
            <Link
              href="/my-events"
              className="text-sm text-orange-500 font-semibold hover:text-orange-600"
            >
              My Events →
            </Link>
          )}
        </div>

        {/* Loading */}
        {loading ? (
          <EventsLoadingSkeleton />
        ) : events.length === 0 ? (
          <EmptyEvents selectedCategory={selectedCategory} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {events.map((event) => {
              const joined      = isUserJoined(event);
              const isJoining   = joiningId === event._id;
              const spotsLeft   = event.maxAttendees > 0
                ? event.maxAttendees - (event.currentAttendees || 0)
                : null;
              const isFull      = spotsLeft !== null && spotsLeft <= 0;
              const fillPercent = event.maxAttendees > 0
                ? Math.min(
                    Math.round(((event.currentAttendees || 0) / event.maxAttendees) * 100),
                    100
                  )
                : 0;

              return (
                <div
                  key={event._id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300"
                >
                  {/* Card Header */}
                  <div className="bg-gradient-to-r from-orange-400 to-orange-600 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-white/25 flex items-center justify-center text-2xl flex-shrink-0">
                          {categoryEmojis[event.category] || '🎉'}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-white leading-tight line-clamp-1">
                            {event.title}
                          </h3>
                          <p className="text-orange-100 text-xs mt-0.5 truncate">
                            by {event.organizer?.ngoDetails?.ngoName || event.organizer?.name || 'Organizer'}
                          </p>
                        </div>
                      </div>

                      {/* Days Until */}
                      <span className="bg-white/20 text-white text-xs px-2 py-1 rounded-full font-bold flex-shrink-0 whitespace-nowrap">
                        {getDaysUntil(event.startDate)}
                      </span>
                    </div>
                  </div>

                  <div className="p-4">
                    {/* Description */}
                    <p className="text-gray-500 text-sm leading-relaxed mb-3 line-clamp-2">
                      {event.description}
                    </p>

                    {/* Event Details */}
                    <div className="space-y-1.5 mb-3">
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <span>📅</span>
                        <span className="font-medium">{formatDate(event.startDate)}</span>
                      </div>
                      {(event.startTime || event.endTime) && (
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <span>🕒</span>
                          <span>
                            {formatTime(event.startTime)}
                            {event.endTime && ` - ${formatTime(event.endTime)}`}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>📍</span>
                        <span className="truncate">
                          {event.location?.isOnline
                            ? '🌐 Online Event'
                            : `${event.location?.address ? event.location.address + ', ' : ''}${event.location?.city}, ${event.location?.state}`
                          }
                        </span>
                      </div>
                    </div>

                    {/* Attendees Progress */}
                    {event.maxAttendees > 0 && (
                      <div className="mb-3">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-500">
                            👥 <span className="font-semibold text-gray-700">
                              {event.currentAttendees || 0}
                            </span> going
                          </span>
                          <span className={cn(
                            'font-semibold',
                            isFull ? 'text-red-500' : 'text-gray-400'
                          )}>
                            {isFull ? '😔 Full!' : `${spotsLeft} spots left`}
                          </span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-1.5">
                          <div
                            className={cn(
                              'h-1.5 rounded-full transition-all',
                              isFull        ? 'bg-red-400'    :
                              fillPercent > 70 ? 'bg-yellow-400' : 'bg-green-400'
                            )}
                            style={{ width: `${fillPercent}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* No max attendees - show count only */}
                    {!event.maxAttendees && (
                      <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                        <span>👥</span>
                        <span>
                          <span className="font-semibold text-gray-700">
                            {event.currentAttendees || 0}
                          </span> going • Unlimited spots
                        </span>
                      </div>
                    )}

                    {/* Tags */}
                    {event.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {event.tags.slice(0, 3).map(tag => (
                          <span
                            key={tag}
                            className="text-xs text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Footer Actions */}
                    <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                      {/* Free/Paid Badge */}
                      <span className={cn(
                        'text-xs px-2 py-1 rounded-full font-semibold flex-shrink-0',
                        event.isFree
                          ? 'bg-green-100 text-green-600'
                          : 'bg-blue-100 text-blue-600'
                      )}>
                        {event.isFree
                          ? '🆓 Free'
                          : `₹${event.registrationFee}`
                        }
                      </span>

                      {/* Join / Leave Button */}
                      <button
                        onClick={() => handleJoin(event._id)}
                        disabled={isJoining || (isFull && !joined)}
                        className={cn(
                          'flex-1 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer disabled:opacity-60',
                          joined
                            ? 'bg-green-100 text-green-700 hover:bg-red-50 hover:text-red-500'
                            : isFull
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-orange-500 text-white hover:bg-orange-600 shadow-sm'
                        )}
                      >
                        {isJoining  ? '⏳ ...' :
                         joined     ? '✅ Going' :
                         isFull     ? '😔 Full'  :
                                      '🎉 Join'}
                      </button>

                      {/* Details Button */}
                      <Link
                        href={`/events/${event._id}`}
                        className="px-3 py-2 border-2 border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:border-orange-400 hover:text-orange-500 transition-colors flex-shrink-0"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Helper Components ──────────────────────────

function EmptyEvents({ selectedCategory }) {
  return (
    <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
      <div className="text-6xl mb-4">🎉</div>
      <h3 className="text-xl font-bold text-gray-800 mb-2">
        {selectedCategory === 'all'
          ? 'No Events Yet!'
          : `No ${selectedCategory.replace('_', ' ')} events`
        }
      </h3>
      <p className="text-gray-500 text-sm mb-5">
        {selectedCategory === 'all'
          ? 'Be the first to create an event in your community!'
          : 'Try a different category or create one!'
        }
      </p>
      <Link
        href="/events/create"
        className="inline-flex items-center gap-2 bg-orange-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-orange-600 transition-colors shadow-md"
      >
        <span>+</span>
        <span>Create First Event</span>
      </Link>
    </div>
  );
}

function EventsLoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {[1, 2, 3, 4].map(i => (
        <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse">
          <div className="h-20 bg-orange-200" />
          <div className="p-4 space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4" />
            <div className="h-3 bg-gray-200 rounded" />
            <div className="h-3 bg-gray-200 rounded w-5/6" />
            <div className="h-3 bg-gray-200 rounded w-1/2" />
            <div className="h-9 bg-gray-200 rounded-xl mt-4" />
          </div>
        </div>
      ))}
    </div>
  );
}