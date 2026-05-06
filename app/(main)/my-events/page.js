'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const statusConfig = {
  upcoming:  { color: 'bg-blue-100   text-blue-700',   emoji: '📅', dot: 'bg-blue-400'   },
  ongoing:   { color: 'bg-green-100  text-green-700',  emoji: '🔥', dot: 'bg-green-400'  },
  completed: { color: 'bg-gray-100   text-gray-600',   emoji: '✅', dot: 'bg-gray-400'   },
  cancelled: { color: 'bg-red-100    text-red-600',    emoji: '❌', dot: 'bg-red-400'    },
};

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

export default function MyEventsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [events, setEvents]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [deleting, setDeleting]   = useState('');
  const [activeTab, setActiveTab] = useState('organized');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }
    if (status === 'authenticated') {
      fetchMyEvents();
    }
  }, [status]);

  const fetchMyEvents = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/events/my-events');
      if (response.data.success) {
        setEvents(response.data.events);
      }
    } catch (error) {
      console.error('Failed to fetch events:', error);
      toast.error('Failed to load your events');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (eventId, title) => {
    if (!confirm(`Delete event "${title}"?`)) return;
    setDeleting(eventId);
    try {
      await axios.delete(`/api/events/${eventId}`);
      setEvents(prev => prev.filter(e => e._id !== eventId));
      toast.success('Event deleted! 🗑️');
    } catch (error) {
      toast.error('Failed to delete event');
    } finally {
      setDeleting('');
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
    });
  };

  const getDaysUntil = (dateStr) => {
    const diff = Math.ceil((new Date(dateStr) - new Date()) / 86400000);
    if (diff === 0)  return '🔥 Today';
    if (diff === 1)  return '⏰ Tomorrow';
    if (diff < 0)   return `${Math.abs(diff)}d ago`;
    return `In ${diff} days`;
  };

  // Filter by tab
  const joinedEvents    = events.filter(e =>
    e.attendees?.some(a =>
      a.user?._id?.toString() === session?.user?.id ||
      a.user?.toString()      === session?.user?.id
    ) && e.organizer?._id?.toString() !== session?.user?.id
  );

  const organizedEvents = events.filter(e =>
    e.organizer?._id?.toString() === session?.user?.id ||
    e.organizer?.toString()      === session?.user?.id
  );

  const displayEvents = activeTab === 'organized' ? organizedEvents : joinedEvents;

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <div className="bg-orange-500 h-40" />
        <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-2xl p-5 animate-pulse h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold mb-1">🎉 My Events</h1>
              <p className="text-orange-100 text-sm">
                Events you created and joined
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
          <div className="grid grid-cols-2 gap-4 mt-5">
            {[
              { emoji: '🎯', label: 'Created Events', count: organizedEvents.length },
              { emoji: '✅', label: 'Joined Events',  count: joinedEvents.length    },
            ].map((stat) => (
              <div key={stat.label} className="bg-white/20 rounded-xl p-4 text-center">
                <p className="text-2xl">{stat.emoji}</p>
                <p className="text-2xl font-bold">{stat.count}</p>
                <p className="text-orange-100 text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-2 mb-5 flex gap-2">
          {[
            { id: 'organized', label: 'Created by Me', emoji: '🎯', count: organizedEvents.length },
            { id: 'joined',    label: 'Joined Events', emoji: '✅', count: joinedEvents.length    },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer',
                activeTab === tab.id
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-gray-500 hover:bg-orange-50 hover:text-orange-500'
              )}
            >
              <span>{tab.emoji}</span>
              <span>{tab.label}</span>
              <span className={cn(
                'text-xs px-1.5 py-0.5 rounded-full font-bold',
                activeTab === tab.id ? 'bg-white/30' : 'bg-gray-100'
              )}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Events List */}
        {displayEvents.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="text-5xl mb-4">
              {activeTab === 'organized' ? '🎯' : '✅'}
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              {activeTab === 'organized'
                ? "You haven't created any events yet"
                : "You haven't joined any events yet"
              }
            </h3>
            <p className="text-gray-500 text-sm mb-5">
              {activeTab === 'organized'
                ? 'Create your first event and make a difference!'
                : 'Browse events and join something meaningful!'
              }
            </p>
            <Link
              href={activeTab === 'organized' ? '/events/create' : '/events'}
              className="inline-flex items-center gap-2 bg-orange-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-orange-600 transition-colors shadow-md"
            >
              <span>{activeTab === 'organized' ? '+ Create Event' : '🎉 Browse Events'}</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {displayEvents.map((event) => {
              const statusInfo  = statusConfig[event.status] || statusConfig.upcoming;
              const isOrganizer = event.organizer?._id?.toString() === session?.user?.id;

              return (
                <div
                  key={event._id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
                >
                  {/* Card Header */}
                  <div className="px-5 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">
                        {categoryEmojis[event.category] || '🎉'}
                      </span>
                      <span className="text-xs font-semibold text-gray-500 capitalize">
                        {event.category?.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={cn('w-2 h-2 rounded-full', statusInfo.dot)} />
                      <span className={cn('text-xs px-2 py-0.5 rounded-full font-semibold', statusInfo.color)}>
                        {statusInfo.emoji} {event.status}
                      </span>
                      {isOrganizer && (
                        <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full font-semibold">
                          🎯 Organizer
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-gray-800 mb-1 line-clamp-1">
                          {event.title}
                        </h3>
                        <p className="text-gray-500 text-sm line-clamp-2 mb-3">
                          {event.description}
                        </p>

                        {/* Meta */}
                        <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                          <span className="flex items-center gap-1">
                            <span>📅</span>
                            <span>{formatDate(event.startDate)}</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <span>📍</span>
                            <span>{event.location?.city}, {event.location?.state}</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <span>👥</span>
                            <span>{event.currentAttendees || 0} attending</span>
                          </span>
                          <span className="font-semibold text-orange-500">
                            {getDaysUntil(event.startDate)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100 flex-wrap">
                      <Link
                        href={`/events/${event._id}`}
                        className="flex items-center gap-1.5 px-4 py-2 bg-orange-50 text-orange-600 rounded-xl text-sm font-semibold hover:bg-orange-100 transition-colors"
                      >
                        <span>👁️</span>
                        <span>View Details</span>
                      </Link>

                      {isOrganizer && (
                        <>
                          <Link
                            href={`/events/${event._id}`}
                            className="flex items-center gap-1.5 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-sm font-semibold hover:bg-blue-100 transition-colors"
                          >
                            <span>✏️</span>
                            <span>Manage</span>
                          </Link>

                          <button
                            onClick={() => handleDelete(event._id, event.title)}
                            disabled={deleting === event._id}
                            className="flex items-center gap-1.5 px-4 py-2 bg-red-50 text-red-500 rounded-xl text-sm font-semibold hover:bg-red-100 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <span>{deleting === event._id ? '⏳' : '🗑️'}</span>
                            <span>Delete</span>
                          </button>
                        </>
                      )}

                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(
                            `${window.location.origin}/events/${event._id}`
                          );
                          toast.success('Event link copied! 📋');
                        }}
                        className="flex items-center gap-1.5 px-4 py-2 bg-gray-50 text-gray-600 rounded-xl text-sm font-semibold hover:bg-gray-100 transition-colors cursor-pointer ml-auto"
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
    </div>
  );
}