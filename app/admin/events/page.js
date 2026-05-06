'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function AdminEventsPage() {
  const [events, setEvents]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [deleting, setDeleting] = useState('');

  useEffect(() => { fetchEvents(); }, []);

  const fetchEvents = async () => {
    try {
      const res = await axios.get('/api/events?limit=50');
      if (res.data.success) setEvents(res.data.events);
    } catch {
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!confirm(`Delete "${title}"?`)) return;
    setDeleting(id);
    try {
      await axios.delete(`/api/events/${id}`);
      setEvents(prev => prev.filter(e => e._id !== id));
      toast.success('Event deleted!');
    } catch {
      toast.error('Failed to delete');
    } finally {
      setDeleting('');
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

  const categoryEmojis = {
    food_drive: '🍱', medical_camp: '🏥', education: '📚',
    clothes_drive: '👕', tree_plantation: '🌱', blood_donation: '🩸',
    awareness: '📢', fundraiser: '💰', volunteer_meet: '🤝', other: '🎉',
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">🎉 Events Management</h1>
          <p className="text-gray-400 text-sm mt-1">{events.length} events</p>
        </div>
        <Link
          href="/events/create"
          className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
        >
          + Create Event
        </Link>
      </div>

      <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center">
            <div className="animate-spin text-4xl mb-3">⚙️</div>
            <p className="text-gray-500">Loading...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-5xl mb-3">🎉</p>
            <p className="text-gray-400">No events yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-800">
            {events.map((event) => (
              <div key={event._id} className="p-4 hover:bg-gray-800/30 transition-colors">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-orange-500/20 border border-orange-500/30 flex items-center justify-center text-xl flex-shrink-0">
                      {categoryEmojis[event.category] || '🎉'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-200 font-bold truncate">{event.title}</p>
                      <p className="text-gray-500 text-xs mt-0.5">
                        by {event.organizer?.ngoDetails?.ngoName || event.organizer?.name}
                      </p>
                      <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-gray-500">
                        <span>📅 {formatDate(event.startDate)}</span>
                        <span>📍 {event.location?.city}</span>
                        <span>👥 {event.currentAttendees || 0} attending</span>
                        <span className={cn(
                          'px-2 py-0.5 rounded-full font-semibold',
                          event.isFree
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-blue-500/20 text-blue-400'
                        )}>
                          {event.isFree ? '🆓 Free' : `₹${event.registrationFee}`}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 flex-shrink-0">
                    <Link
                      href={`/events/${event._id}`}
                      className="px-3 py-1.5 bg-blue-500/10 border border-blue-500/30 text-blue-400 rounded-xl text-xs font-semibold hover:bg-blue-500/20 transition-colors"
                    >
                      👁️ View
                    </Link>
                    <button
                      onClick={() => handleDelete(event._id, event.title)}
                      disabled={deleting === event._id}
                      className="px-3 py-1.5 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl text-xs font-semibold hover:bg-red-500/20 transition-colors cursor-pointer"
                    >
                      {deleting === event._id ? '⏳' : '🗑️'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}