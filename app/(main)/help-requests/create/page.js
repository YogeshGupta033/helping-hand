'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

// ─── Data ─────────────────────────────────────
const categories = [
  { id: 'food',      emoji: '🍱', label: 'Food',        desc: 'Meals, groceries, water'        },
  { id: 'medical',   emoji: '🏥', label: 'Medical',     desc: 'Medicine, treatment, emergency' },
  { id: 'shelter',   emoji: '🏠', label: 'Shelter',     desc: 'Housing, night stay'            },
  { id: 'education', emoji: '📚', label: 'Education',   desc: 'Books, fees, coaching'          },
  { id: 'clothes',   emoji: '👕', label: 'Clothes',     desc: 'Clothing, shoes, blankets'      },
  { id: 'financial', emoji: '💰', label: 'Financial',   desc: 'Money help, bill payment'       },
  { id: 'disaster',  emoji: '🌊', label: 'Disaster',    desc: 'Flood, fire, earthquake'        },
  { id: 'elderly',   emoji: '👴', label: 'Elderly',     desc: 'Senior citizen help'            },
  { id: 'children',  emoji: '👶', label: 'Children',    desc: 'Child welfare, orphans'         },
  { id: 'other',     emoji: '🤝', label: 'Other',       desc: 'Any other type of help'         },
];

const urgencyLevels = [
  { id: 'low',      emoji: '🟢', label: 'Low',      desc: 'Can wait a few days',    color: 'border-green-400  bg-green-50  text-green-700'  },
  { id: 'medium',   emoji: '🟡', label: 'Medium',   desc: 'Needed within 24 hours', color: 'border-yellow-400 bg-yellow-50 text-yellow-700' },
  { id: 'high',     emoji: '🟠', label: 'High',     desc: 'Needed urgently',        color: 'border-orange-400 bg-orange-50 text-orange-700' },
  { id: 'critical', emoji: '🔴', label: 'Critical', desc: 'Life threatening!',      color: 'border-red-400    bg-red-50    text-red-700'    },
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

// ─── Steps ────────────────────────────────────
const STEPS = [
  { number: 1, label: 'Category'   },
  { number: 2, label: 'Details'    },
  { number: 3, label: 'Location'   },
  { number: 4, label: 'Review'     },
];

export default function CreateHelpRequestPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    category:     '',
    urgency:      'medium',
    title:        '',
    description:  '',
    peopleCount:  1,
    contactPhone: '',
    isAnonymous:  false,
    location: {
      address: '',
      city:    '',
      state:   '',
      pincode: '',
    },
  });

  const [errors, setErrors] = useState({});

  // ─── Handlers ───────────────────────────────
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
    // Clear error
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // ─── Validation per step ────────────────────
  const validateStep = (step) => {
    const newErrors = {};

    if (step === 1) {
      if (!formData.category) newErrors.category = 'Please select a category';
    }

    if (step === 2) {
      if (!formData.title || formData.title.length < 10) {
        newErrors.title = 'Title must be at least 10 characters';
      }
      if (!formData.description || formData.description.length < 20) {
        newErrors.description = 'Description must be at least 20 characters';
      }
    }

    if (step === 3) {
      if (!formData.location.city)  newErrors['location.city']  = 'City is required';
      if (!formData.location.state) newErrors['location.state'] = 'State is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
      window.scrollTo(0, 0);
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => prev - 1);
    window.scrollTo(0, 0);
  };

  // ─── Submit ─────────────────────────────────
  const handleSubmit = async () => {
    if (!session) {
      toast.error('Please login first!');
      router.push('/login');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/help-requests', formData);

      if (response.data.success) {
        toast.success('Help request posted! 🎉');
        router.push('/help-requests');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Something went wrong';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const selectedCategory = categories.find(c => c.id === formData.category);
  const selectedUrgency  = urgencyLevels.find(u => u.id === formData.urgency);

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Top Bar */}
      <div className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link
            href="/help-requests"
            className="p-2 rounded-xl hover:bg-gray-100 transition-colors text-gray-500"
          >
            ← Back
          </Link>
          <div>
            <h1 className="font-bold text-gray-800">Post Help Request</h1>
            <p className="text-xs text-gray-500">Step {currentStep} of {STEPS.length}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="max-w-2xl mx-auto px-4 pb-4">
          <div className="flex items-center gap-2">
            {STEPS.map((step, index) => (
              <div key={step.number} className="flex items-center flex-1">
                <div className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300',
                  currentStep > step.number
                    ? 'bg-green-500 text-white'
                    : currentStep === step.number
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'bg-gray-200 text-gray-400'
                )}>
                  {currentStep > step.number ? '✓' : step.number}
                </div>
                <div className="ml-1 hidden sm:block">
                  <p className={cn(
                    'text-xs font-medium',
                    currentStep >= step.number ? 'text-gray-700' : 'text-gray-400'
                  )}>
                    {step.label}
                  </p>
                </div>
                {index < STEPS.length - 1 && (
                  <div className={cn(
                    'flex-1 h-1 mx-2 rounded-full transition-all duration-300',
                    currentStep > step.number ? 'bg-green-400' : 'bg-gray-200'
                  )} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="max-w-2xl mx-auto px-4 py-6">

        {/* ── STEP 1: Category ── */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-1">
                What kind of help do you need? 🤝
              </h2>
              <p className="text-gray-500 text-sm mb-6">
                Select the category that best describes your situation
              </p>

              {errors.category && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl">
                  <p className="text-red-600 text-sm">⚠️ {errors.category}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleChange('category', cat.id)}
                    className={cn(
                      'p-4 rounded-xl border-2 text-left transition-all duration-200 cursor-pointer',
                      formData.category === cat.id
                        ? 'border-orange-500 bg-orange-50 shadow-md'
                        : 'border-gray-200 hover:border-orange-300 hover:bg-orange-50'
                    )}
                  >
                    <span className="text-3xl block mb-2">{cat.emoji}</span>
                    <p className="font-semibold text-gray-800 text-sm">{cat.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{cat.desc}</p>
                    {formData.category === cat.id && (
                      <span className="inline-block mt-2 text-xs bg-orange-500 text-white px-2 py-0.5 rounded-full">
                        Selected ✓
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Urgency Level */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-gray-800 mb-1">How urgent is this? ⚡</h3>
              <p className="text-gray-500 text-sm mb-4">This helps volunteers prioritize</p>

              <div className="grid grid-cols-2 gap-3">
                {urgencyLevels.map((level) => (
                  <button
                    key={level.id}
                    onClick={() => handleChange('urgency', level.id)}
                    className={cn(
                      'p-3 rounded-xl border-2 text-left transition-all duration-200 cursor-pointer',
                      formData.urgency === level.id
                        ? level.color + ' border-2'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xl">{level.emoji}</span>
                      <span className="font-semibold text-sm">{level.label}</span>
                    </div>
                    <p className="text-xs text-gray-500">{level.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 2: Details ── */}
        {currentStep === 2 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-gray-800 mb-1">
                Tell us more 📝
              </h2>
              <p className="text-gray-500 text-sm">
                The more details you provide, the faster you'll get help
              </p>
            </div>

            {/* Category Badge */}
            {selectedCategory && (
              <div className="flex items-center gap-2 p-3 bg-orange-50 rounded-xl border border-orange-200">
                <span className="text-2xl">{selectedCategory.emoji}</span>
                <div>
                  <p className="font-semibold text-orange-700 text-sm">
                    {selectedCategory.label} Help
                  </p>
                  <p className="text-xs text-orange-500">{selectedCategory.desc}</p>
                </div>
              </div>
            )}

            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Request Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Need food for family of 4 in Mumbai"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                maxLength={100}
                className={cn(
                  'w-full px-4 py-3 rounded-xl border-2 text-gray-800 placeholder-gray-400 focus:outline-none transition-all duration-200 text-sm',
                  errors.title
                    ? 'border-red-400 bg-red-50 focus:border-red-500'
                    : 'border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white'
                )}
              />
              <div className="flex justify-between mt-1">
                {errors.title
                  ? <p className="text-xs text-red-500">⚠️ {errors.title}</p>
                  : <p className="text-xs text-gray-400">Min 10 characters</p>
                }
                <p className="text-xs text-gray-400">{formData.title.length}/100</p>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Describe your situation <span className="text-red-500">*</span>
              </label>
              <textarea
                placeholder="Please explain your situation in detail. What happened? How many people need help? What exactly do you need? Any medical conditions?"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                rows={5}
                maxLength={1000}
                className={cn(
                  'w-full px-4 py-3 rounded-xl border-2 text-gray-800 placeholder-gray-400 focus:outline-none transition-all duration-200 text-sm resize-none',
                  errors.description
                    ? 'border-red-400 bg-red-50 focus:border-red-500'
                    : 'border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white'
                )}
              />
              <div className="flex justify-between mt-1">
                {errors.description
                  ? <p className="text-xs text-red-500">⚠️ {errors.description}</p>
                  : <p className="text-xs text-gray-400">Min 20 characters</p>
                }
                <p className="text-xs text-gray-400">{formData.description.length}/1000</p>
              </div>
            </div>

            {/* People Count */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                How many people need help?
              </label>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => handleChange('peopleCount', Math.max(1, formData.peopleCount - 1))}
                  className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-orange-100 text-gray-700 font-bold text-xl transition-colors cursor-pointer flex items-center justify-center"
                >
                  −
                </button>
                <div className="flex-1 text-center">
                  <span className="text-3xl font-bold text-orange-500">
                    {formData.peopleCount}
                  </span>
                  <p className="text-xs text-gray-400 mt-1">
                    {formData.peopleCount === 1 ? 'person' : 'people'}
                  </p>
                </div>
                <button
                  onClick={() => handleChange('peopleCount', Math.min(1000, formData.peopleCount + 1))}
                  className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-orange-100 text-gray-700 font-bold text-xl transition-colors cursor-pointer flex items-center justify-center"
                >
                  +
                </button>
              </div>
            </div>

            {/* Contact Phone */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Contact Phone Number
              </label>
              <input
                type="tel"
                placeholder="+91 98765 43210"
                value={formData.contactPhone}
                onChange={(e) => handleChange('contactPhone', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all duration-200 text-sm"
              />
            </div>

            {/* Anonymous Toggle */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
              <div>
                <p className="font-semibold text-gray-700 text-sm">Post Anonymously</p>
                <p className="text-xs text-gray-500">Your name won't be shown publicly</p>
              </div>
              <button
                onClick={() => handleChange('isAnonymous', !formData.isAnonymous)}
                className={cn(
                  'w-12 h-6 rounded-full transition-all duration-300 cursor-pointer relative',
                  formData.isAnonymous ? 'bg-orange-500' : 'bg-gray-300'
                )}
              >
                <span className={cn(
                  'absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-300',
                  formData.isAnonymous ? 'left-6' : 'left-0.5'
                )} />
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 3: Location ── */}
        {currentStep === 3 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-gray-800 mb-1">
                Where do you need help? 📍
              </h2>
              <p className="text-gray-500 text-sm">
                This helps us find nearby volunteers and NGOs
              </p>
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Street Address
              </label>
              <input
                type="text"
                placeholder="House No, Street, Area..."
                value={formData.location.address}
                onChange={(e) => handleChange('location.address', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all duration-200 text-sm"
              />
            </div>

            {/* City & Pincode */}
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
                    'w-full px-4 py-3 rounded-xl border-2 text-gray-800 placeholder-gray-400 focus:outline-none transition-all duration-200 text-sm',
                    errors['location.city']
                      ? 'border-red-400 bg-red-50'
                      : 'border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white'
                  )}
                />
                {errors['location.city'] && (
                  <p className="text-xs text-red-500 mt-1">⚠️ {errors['location.city']}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Pincode
                </label>
                <input
                  type="text"
                  placeholder="400001"
                  value={formData.location.pincode}
                  onChange={(e) => handleChange('location.pincode', e.target.value)}
                  maxLength={6}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all duration-200 text-sm"
                />
              </div>
            </div>

            {/* State */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                State <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.location.state}
                onChange={(e) => handleChange('location.state', e.target.value)}
                className={cn(
                  'w-full px-4 py-3 rounded-xl border-2 text-gray-800 focus:outline-none transition-all duration-200 text-sm',
                  errors['location.state']
                    ? 'border-red-400 bg-red-50'
                    : 'border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white'
                )}
              >
                <option value="">Select State...</option>
                {indianStates.map((state) => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
              {errors['location.state'] && (
                <p className="text-xs text-red-500 mt-1">⚠️ {errors['location.state']}</p>
              )}
            </div>

            {/* Location Note */}
            <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-xl border border-blue-200">
              <span className="text-2xl">📍</span>
              <div>
                <p className="font-semibold text-blue-700 text-sm">Location Privacy</p>
                <p className="text-xs text-blue-600 mt-0.5">
                  Your exact address is only shared with verified volunteers who accept your request. 
                  Only city & state are shown publicly.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 4: Review ── */}
        {currentStep === 4 && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-1">
                Review your request 👀
              </h2>
              <p className="text-gray-500 text-sm mb-6">
                Please verify all details before posting
              </p>

              {/* Summary Cards */}
              <div className="space-y-3">

                {/* Category & Urgency */}
                <div className="flex gap-3">
                  <div className="flex-1 p-3 bg-orange-50 rounded-xl border border-orange-200">
                    <p className="text-xs text-gray-500 mb-1">Category</p>
                    <p className="font-semibold text-gray-800 flex items-center gap-2">
                      <span>{selectedCategory?.emoji}</span>
                      <span>{selectedCategory?.label}</span>
                    </p>
                  </div>
                  <div className="flex-1 p-3 bg-orange-50 rounded-xl border border-orange-200">
                    <p className="text-xs text-gray-500 mb-1">Urgency</p>
                    <p className="font-semibold text-gray-800 flex items-center gap-2">
                      <span>{selectedUrgency?.emoji}</span>
                      <span>{selectedUrgency?.label}</span>
                    </p>
                  </div>
                </div>

                {/* Title */}
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <p className="text-xs text-gray-500 mb-1">Title</p>
                  <p className="font-semibold text-gray-800">{formData.title}</p>
                </div>

                {/* Description */}
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <p className="text-xs text-gray-500 mb-1">Description</p>
                  <p className="text-gray-700 text-sm leading-relaxed">{formData.description}</p>
                </div>

                {/* Location */}
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <p className="text-xs text-gray-500 mb-1">Location</p>
                  <p className="font-semibold text-gray-800 flex items-center gap-2">
                    <span>📍</span>
                    <span>{formData.location.city}, {formData.location.state}</span>
                    {formData.location.pincode && <span className="text-gray-500">- {formData.location.pincode}</span>}
                  </p>
                </div>

                {/* People & Contact */}
                <div className="flex gap-3">
                  <div className="flex-1 p-3 bg-gray-50 rounded-xl border border-gray-200">
                    <p className="text-xs text-gray-500 mb-1">People</p>
                    <p className="font-semibold text-gray-800">
                      👥 {formData.peopleCount} {formData.peopleCount === 1 ? 'person' : 'people'}
                    </p>
                  </div>
                  {formData.contactPhone && (
                    <div className="flex-1 p-3 bg-gray-50 rounded-xl border border-gray-200">
                      <p className="text-xs text-gray-500 mb-1">Contact</p>
                      <p className="font-semibold text-gray-800">📱 {formData.contactPhone}</p>
                    </div>
                  )}
                </div>

                {/* Anonymous Badge */}
                {formData.isAnonymous && (
                  <div className="p-3 bg-purple-50 rounded-xl border border-purple-200">
                    <p className="text-purple-700 text-sm font-medium">
                      🎭 This request will be posted anonymously
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Terms */}
            <div className="p-4 bg-yellow-50 rounded-xl border border-yellow-200">
              <p className="text-yellow-800 text-sm font-medium mb-1">⚠️ Important</p>
              <p className="text-yellow-700 text-xs leading-relaxed">
                By posting this request, you confirm that all information is accurate. 
                False requests may result in account suspension. 
                Your request will expire in 7 days if not resolved.
              </p>
            </div>
          </div>
        )}

        {/* ── Navigation Buttons ── */}
        <div className="flex gap-3 mt-6">
          {currentStep > 1 && (
            <button
              onClick={prevStep}
              className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
            >
              ← Previous
            </button>
          )}

          {currentStep < STEPS.length ? (
            <button
              onClick={nextStep}
              className="flex-1 py-3 rounded-xl bg-orange-500 text-white font-semibold hover:bg-orange-600 transition-colors duration-200 cursor-pointer shadow-md"
            >
              Next Step →
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 py-3 rounded-xl bg-green-500 text-white font-bold hover:bg-green-600 transition-colors duration-200 cursor-pointer shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <span>Posting...</span>
                </>
              ) : (
                <span>🚀 Post Request</span>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}