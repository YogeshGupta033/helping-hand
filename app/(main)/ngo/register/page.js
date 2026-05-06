'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const categories = [
  { id: 'education',   emoji: '📚', label: 'Education'   },
  { id: 'health',      emoji: '🏥', label: 'Health'      },
  { id: 'food',        emoji: '🍱', label: 'Food'        },
  { id: 'shelter',     emoji: '🏠', label: 'Shelter'     },
  { id: 'environment', emoji: '🌱', label: 'Environment' },
  { id: 'children',    emoji: '👶', label: 'Children'    },
  { id: 'elderly',     emoji: '👴', label: 'Elderly'     },
  { id: 'women',       emoji: '👩', label: 'Women'       },
  { id: 'disaster',    emoji: '🌊', label: 'Disaster'    },
  { id: 'other',       emoji: '🤝', label: 'Other'       },
];

export default function NGORegisterPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [loading, setLoading]   = useState(false);
  const [formData, setFormData] = useState({
    ngoName:            '',
    registrationNumber: '',
    category:           '',
    description:        '',
    website:            '',
    phone:              '',
    city:               '',
    state:              '',
    address:            '',
    foundedYear:        '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!formData.ngoName.trim())      e.ngoName     = 'NGO name is required';
    if (!formData.category)            e.category    = 'Please select a category';
    if (!formData.description.trim())  e.description = 'Description is required';
    if (!formData.city.trim())         e.city        = 'City is required';
    if (!formData.state.trim())        e.state       = 'State is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (!session) {
      toast.error('Please login first!');
      router.push('/login');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.patch('/api/user/profile', {
        ngoDetails: {
          ngoName:            formData.ngoName,
          registrationNumber: formData.registrationNumber,
          category:           formData.category,
          description:        formData.description,
          website:            formData.website,
          isApproved:         false,
        },
        phone:    formData.phone,
        location: { city: formData.city, state: formData.state },
      });

      if (response.data.success) {
        toast.success('NGO registration submitted! Awaiting approval 🎉');
        router.push('/ngos');
      }
    } catch (error) {
      toast.error('Registration failed. Try again!');
    } finally {
      setLoading(false);
    }
  };

  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-8 text-center max-w-md w-full shadow-xl">
          <div className="text-5xl mb-4">🏢</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Login Required</h2>
          <p className="text-gray-500 mb-5">Please login to register your NGO</p>
          <Link href="/login" className="block bg-orange-500 text-white py-3 rounded-xl font-bold hover:bg-orange-600 transition-colors">
            Login Now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
        <div className="max-w-2xl mx-auto px-4 py-8 text-center">
          <div className="text-5xl mb-3">🏢</div>
          <h1 className="text-2xl font-bold mb-2">Register Your NGO</h1>
          <p className="text-orange-100 text-sm">
            Join our platform and reach thousands of donors & volunteers
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">

        {/* Benefits */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-5">
          <h3 className="font-bold text-gray-800 mb-3">🌟 Benefits of Joining</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { emoji: '💰', label: 'Receive Donations'    },
              { emoji: '🧑‍🤝‍🧑', label: 'Get Volunteers'  },
              { emoji: '📢', label: 'Post Campaigns'       },
              { emoji: '✓',  label: 'Verified Badge'       },
            ].map((b) => (
              <div key={b.label} className="flex items-center gap-2 p-2 bg-orange-50 rounded-xl">
                <span className="text-xl">{b.emoji}</span>
                <span className="text-sm font-medium text-gray-700">{b.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
          <h3 className="font-bold text-gray-800 text-lg">📋 NGO Details</h3>

          {/* NGO Name */}
          <Field label="NGO / Organization Name" required error={errors.ngoName}>
            <input
              type="text"
              placeholder="e.g. Care Foundation Trust"
              value={formData.ngoName}
              onChange={(e) => handleChange('ngoName', e.target.value)}
              className={cn(
                'w-full px-4 py-3 rounded-xl border-2 text-gray-800 placeholder-gray-400 focus:outline-none transition-all text-sm',
                errors.ngoName
                  ? 'border-red-400 bg-red-50'
                  : 'border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white'
              )}
            />
          </Field>

          {/* Registration Number */}
          <Field label="Registration Number">
            <input
              type="text"
              placeholder="e.g. MH/2015/0012345"
              value={formData.registrationNumber}
              onChange={(e) => handleChange('registrationNumber', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all text-sm"
            />
          </Field>

          {/* Category */}
          <Field label="Category" required error={errors.category}>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleChange('category', cat.id)}
                  className={cn(
                    'flex items-center gap-2 p-3 rounded-xl border-2 text-left transition-all cursor-pointer text-sm font-medium',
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
          </Field>

          {/* Description */}
          <Field label="About Your NGO" required error={errors.description}>
            <textarea
              placeholder="Describe your NGO's mission, work, and impact..."
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={4}
              maxLength={500}
              className={cn(
                'w-full px-4 py-3 rounded-xl border-2 text-gray-800 placeholder-gray-400 focus:outline-none transition-all text-sm resize-none',
                errors.description
                  ? 'border-red-400 bg-red-50'
                  : 'border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white'
              )}
            />
            <p className="text-xs text-gray-400 text-right mt-1">
              {formData.description.length}/500
            </p>
          </Field>

          {/* Location */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="City" required error={errors.city}>
              <input
                type="text"
                placeholder="Mumbai"
                value={formData.city}
                onChange={(e) => handleChange('city', e.target.value)}
                className={cn(
                  'w-full px-4 py-3 rounded-xl border-2 text-gray-800 placeholder-gray-400 focus:outline-none transition-all text-sm',
                  errors.city
                    ? 'border-red-400 bg-red-50'
                    : 'border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white'
                )}
              />
            </Field>
            <Field label="State" required error={errors.state}>
              <input
                type="text"
                placeholder="Maharashtra"
                value={formData.state}
                onChange={(e) => handleChange('state', e.target.value)}
                className={cn(
                  'w-full px-4 py-3 rounded-xl border-2 text-gray-800 placeholder-gray-400 focus:outline-none transition-all text-sm',
                  errors.state
                    ? 'border-red-400 bg-red-50'
                    : 'border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white'
                )}
              />
            </Field>
          </div>

          {/* Contact */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Phone">
              <input
                type="tel"
                placeholder="+91 98765 43210"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all text-sm"
              />
            </Field>
            <Field label="Website">
              <input
                type="text"
                placeholder="yourngp.org"
                value={formData.website}
                onChange={(e) => handleChange('website', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all text-sm"
              />
            </Field>
          </div>

          {/* Info Note */}
          <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
            <p className="text-blue-700 text-sm font-medium mb-1">ℹ️ Approval Process</p>
            <p className="text-blue-600 text-xs leading-relaxed">
              Your NGO registration will be reviewed by our team within 2-3 business days.
              Once approved, your NGO will appear in the directory and can receive donations.
            </p>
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
                <span>Submitting...</span>
              </>
            ) : (
              <span>Submit Registration 🏢</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, required, error, children }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">⚠️ {error}</p>}
    </div>
  );
}