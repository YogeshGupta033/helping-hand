'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const categories = [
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

const indianStates = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
  'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
  'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra',
  'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu & Kashmir', 'Ladakh',
];

export default function CreateEventPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [loading, setLoading]   = useState(false);
  const [errors, setErrors]     = useState({});
  const [formData, setFormData] = useState({
    title:           '',
    description:     '',
    category:        '',
    startDate:       '',
    endDate:         '',
    startTime:       '',
    endTime:         '',
    maxAttendees:    '',
    isFree:          true,
    registrationFee: '',
    location: {
      address: '',
      city:    '',
      state:   '',
      pincode: '',
      isOnline: false,
      meetLink: '',
    },
    tags: '',
  });

  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-8 text-center max-w-md w-full shadow-xl">
          <div className="text-5xl mb-4">🎉</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Login Required</h2>
          <p className="text-gray-500 mb-5">Please login to create events</p>
          <Link href="/login" className="block bg-orange-500 text-white py-3 rounded-xl font-bold hover:bg-orange-600 transition-colors">
            Login Now
          </Link>
        </div>
      </div>
    );
  }

  const handleChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value },
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!formData.title.trim())       e.title       = 'Title is required';
    if (!formData.description.trim()) e.description = 'Description is required';
    if (!formData.category)           e.category    = 'Category is required';
    if (!formData.startDate)          e.startDate   = 'Start date is required';
    if (!formData.location.city)      e.city        = 'City is required';
    if (!formData.location.state)     e.state       = 'State is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const tagsArray = formData.tags
        .split(',')
        .map(t => t.trim())
        .filter(Boolean)
        .map(t => t.startsWith('#') ? t : `#${t}`);

      const response = await axios.post('/api/events', {
        ...formData,
        tags:            tagsArray,
        maxAttendees:    parseInt(formData.maxAttendees) || 0,
        registrationFee: parseFloat(formData.registrationFee) || 0,
      });

      if (response.data.success) {
        toast.success('Event created! 🎉');
        router.push('/events');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/events" className="text-gray-500 hover:text-gray-700 text-sm">
            ← Back
          </Link>
          <div>
            <h1 className="font-bold text-gray-800">Create Event</h1>
            <p className="text-xs text-gray-500">Share your event with the community</p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Basic Info */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
            <h2 className="font-bold text-gray-800 flex items-center gap-2">
              <span>📋</span> Event Details
            </h2>

            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Event Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Free Food Distribution Drive"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                maxLength={100}
                className={cn(
                  'w-full px-4 py-3 rounded-xl border-2 text-gray-800 placeholder-gray-400 focus:outline-none transition-all text-sm',
                  errors.title
                    ? 'border-red-400 bg-red-50'
                    : 'border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white'
                )}
              />
              {errors.title && <p className="text-xs text-red-500 mt-1">⚠️ {errors.title}</p>}
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Category <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleChange('category', cat.id)}
                    className={cn(
                      'flex items-center gap-2 p-3 rounded-xl border-2 text-sm font-medium transition-all cursor-pointer',
                      formData.category === cat.id
                        ? 'border-orange-500 bg-orange-50 text-orange-700'
                        : 'border-gray-200 text-gray-600 hover:border-orange-300'
                    )}
                  >
                    <span className="text-xl">{cat.emoji}</span>
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>
              {errors.category && <p className="text-xs text-red-500 mt-1">⚠️ {errors.category}</p>}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                placeholder="Describe your event in detail..."
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                rows={4}
                maxLength={1000}
                className={cn(
                  'w-full px-4 py-3 rounded-xl border-2 text-gray-800 placeholder-gray-400 focus:outline-none transition-all text-sm resize-none',
                  errors.description
                    ? 'border-red-400 bg-red-50'
                    : 'border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white'
                )}
              />
              <p className="text-xs text-gray-400 text-right mt-1">
                {formData.description.length}/1000
              </p>
            </div>
          </div>

          {/* Date & Time */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
            <h2 className="font-bold text-gray-800 flex items-center gap-2">
              <span>📅</span> Date & Time
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Start Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => handleChange('startDate', e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className={cn(
                    'w-full px-4 py-3 rounded-xl border-2 text-gray-800 focus:outline-none transition-all text-sm',
                    errors.startDate
                      ? 'border-red-400 bg-red-50'
                      : 'border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white'
                  )}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  End Date
                </label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => handleChange('endDate', e.target.value)}
                  min={formData.startDate || new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 focus:outline-none focus:border-orange-400 focus:bg-white transition-all text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Start Time</label>
                <input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => handleChange('startTime', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 focus:outline-none focus:border-orange-400 focus:bg-white transition-all text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">End Time</label>
                <input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => handleChange('endTime', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 focus:outline-none focus:border-orange-400 focus:bg-white transition-all text-sm"
                />
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
            <h2 className="font-bold text-gray-800 flex items-center gap-2">
              <span>📍</span> Location
            </h2>

            {/* Online Toggle */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
              <div>
                <p className="text-sm font-semibold text-gray-700">Online Event</p>
                <p className="text-xs text-gray-400">Event will be held online</p>
              </div>
              <button
                type="button"
                onClick={() => handleChange('location.isOnline', !formData.location.isOnline)}
                className={cn(
                  'w-12 h-6 rounded-full transition-all cursor-pointer relative',
                  formData.location.isOnline ? 'bg-orange-500' : 'bg-gray-300'
                )}
              >
                <span className={cn(
                  'absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all',
                  formData.location.isOnline ? 'left-6' : 'left-0.5'
                )} />
              </button>
            </div>

            {formData.location.isOnline ? (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Meeting Link
                </label>
                <input
                  type="url"
                  placeholder="https://meet.google.com/..."
                  value={formData.location.meetLink}
                  onChange={(e) => handleChange('location.meetLink', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all text-sm"
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Venue Address
                  </label>
                  <input
                    type="text"
                    placeholder="Hall name, street, landmark..."
                    value={formData.location.address}
                    onChange={(e) => handleChange('location.address', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      City <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Mumbai"
                      value={formData.location.city}
                      onChange={(e) => handleChange('location.city', e.target.value)}
                      className={cn(
                        'w-full px-4 py-3 rounded-xl border-2 text-gray-800 placeholder-gray-400 focus:outline-none transition-all text-sm',
                        errors.city
                          ? 'border-red-400 bg-red-50'
                          : 'border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white'
                      )}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      State <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.location.state}
                      onChange={(e) => handleChange('location.state', e.target.value)}
                      className={cn(
                        'w-full px-4 py-3 rounded-xl border-2 text-gray-800 focus:outline-none transition-all text-sm',
                        errors.state
                          ? 'border-red-400 bg-red-50'
                          : 'border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white'
                      )}
                    >
                      <option value="">Select State</option>
                      {indianStates.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Additional Settings */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
            <h2 className="font-bold text-gray-800 flex items-center gap-2">
              <span>⚙️</span> Additional Settings
            </h2>

            {/* Max Attendees */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Maximum Attendees
              </label>
              <input
                type="number"
                placeholder="0 = Unlimited"
                value={formData.maxAttendees}
                onChange={(e) => handleChange('maxAttendees', e.target.value)}
                min="0"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all text-sm"
              />
            </div>

            {/* Free Toggle */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
              <div>
                <p className="text-sm font-semibold text-gray-700">Free Event</p>
                <p className="text-xs text-gray-400">No registration fee required</p>
              </div>
              <button
                type="button"
                onClick={() => handleChange('isFree', !formData.isFree)}
                className={cn(
                  'w-12 h-6 rounded-full transition-all cursor-pointer relative',
                  formData.isFree ? 'bg-orange-500' : 'bg-gray-300'
                )}
              >
                <span className={cn(
                  'absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all',
                  formData.isFree ? 'left-6' : 'left-0.5'
                )} />
              </button>
            </div>

            {!formData.isFree && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Registration Fee (₹)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 99"
                  value={formData.registrationFee}
                  onChange={(e) => handleChange('registrationFee', e.target.value)}
                  min="1"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all text-sm"
                />
              </div>
            )}

            {/* Tags */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Tags
              </label>
              <input
                type="text"
                placeholder="FoodDrive, Mumbai, Community (comma separated)"
                value={formData.tags}
                onChange={(e) => handleChange('tags', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all text-sm"
              />
              <p className="text-xs text-gray-400 mt-1">
                Separate tags with commas
              </p>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-orange-500 text-white rounded-xl font-bold text-lg hover:bg-orange-600 transition-colors cursor-pointer shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span>Creating...</span>
              </>
            ) : (
              <span>🎉 Create Event</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}