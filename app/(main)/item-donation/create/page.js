'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const itemCategories = [
  { id: 'clothes',     emoji: '👕', label: 'Clothes'     },
  { id: 'food',        emoji: '🍱', label: 'Food'        },
  { id: 'books',       emoji: '📚', label: 'Books'       },
  { id: 'electronics', emoji: '💻', label: 'Electronics' },
  { id: 'furniture',   emoji: '🪑', label: 'Furniture'   },
  { id: 'toys',        emoji: '🧸', label: 'Toys'        },
  { id: 'medical',     emoji: '💊', label: 'Medical'     },
  { id: 'kitchen',     emoji: '🍳', label: 'Kitchen'     },
  { id: 'sports',      emoji: '⚽', label: 'Sports'      },
  { id: 'other',       emoji: '📦', label: 'Other'       },
];

const conditions = [
  { id: 'new',  emoji: '✨', label: 'Brand New',     desc: 'Never used'          },
  { id: 'good', emoji: '👍', label: 'Good Condition', desc: 'Used but works well' },
  { id: 'fair', emoji: '👌', label: 'Fair Condition', desc: 'Used with minor wear' },
];

const timeSlots = [
  '8:00 AM - 10:00 AM',
  '10:00 AM - 12:00 PM',
  '12:00 PM - 2:00 PM',
  '2:00 PM - 4:00 PM',
  '4:00 PM - 6:00 PM',
  '6:00 PM - 8:00 PM',
];

const indianStates = [
  'Andhra Pradesh', 'Bihar', 'Delhi', 'Goa', 'Gujarat',
  'Haryana', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Punjab', 'Rajasthan', 'Tamil Nadu',
  'Telangana', 'Uttar Pradesh', 'West Bengal',
];

const STEPS = [
  { number: 1, label: 'Add Items'  },
  { number: 2, label: 'Pickup'     },
  { number: 3, label: 'Confirm'    },
];

export default function CreateItemDonationPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading]         = useState(false);
  const [successData, setSuccessData] = useState(null);

  // ─── Items State ───────────────────────────
  const [items, setItems]   = useState([]);
  const [newItem, setNewItem] = useState({
    name:        '',
    category:    '',
    quantity:    1,
    condition:   'good',
    description: '',
  });

  // ─── Pickup State ──────────────────────────
  const [pickup, setPickup] = useState({
    address:        '',
    city:           '',
    state:          '',
    pincode:        '',
    isPickupNeeded: true,
    pickupDate:     '',
    pickupTimeSlot: '',
    ngoName:        '',
    donorNote:      '',
  });

  const [errors, setErrors] = useState({});

  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-8 text-center max-w-md w-full shadow-xl">
          <div className="text-5xl mb-4">📦</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Login Required</h2>
          <p className="text-gray-500 mb-5">Please login to donate items</p>
          <Link
            href="/login"
            className="block bg-orange-500 text-white py-3 rounded-xl font-bold hover:bg-orange-600 transition-colors"
          >
            Login Now
          </Link>
        </div>
      </div>
    );
  }

  // ─── Add Item ──────────────────────────────
  const handleAddItem = () => {
    if (!newItem.name.trim() || !newItem.category) {
      toast.error('Please fill item name and category!');
      return;
    }
    setItems(prev => [...prev, { ...newItem, id: Date.now() }]);
    setNewItem({ name: '', category: '', quantity: 1, condition: 'good', description: '' });
    toast.success('Item added! ✅');
  };

  const removeItem = (id) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  // ─── Validate Steps ────────────────────────
  const validateStep = (step) => {
    const e = {};
    if (step === 1 && items.length === 0) {
      toast.error('Please add at least one item!');
      return false;
    }
    if (step === 2) {
      if (!pickup.city.trim())    e.city    = 'City is required';
      if (!pickup.state.trim())   e.state   = 'State is required';
      if (!pickup.address.trim()) e.address = 'Address is required';
      if (pickup.isPickupNeeded && !pickup.pickupDate) {
        e.pickupDate = 'Please select pickup date';
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
      window.scrollTo(0, 0);
    }
  };

  // ─── Submit ────────────────────────────────
  const handleSubmit = async () => {
    setLoading(true);
    try {
      const response = await axios.post('/api/item-donations', {
        items: items.map(({ id, ...item }) => item),
        pickupAddress: {
          address: pickup.address,
          city:    pickup.city,
          state:   pickup.state,
          pincode: pickup.pincode,
        },
        pickupDate:     pickup.pickupDate || null,
        pickupTimeSlot: pickup.pickupTimeSlot,
        isPickupNeeded: pickup.isPickupNeeded,
        ngoName:        pickup.ngoName || 'Any Available NGO',
        donorNote:      pickup.donorNote,
      });

      if (response.data.success) {
        setSuccessData(response.data.donation);
      }
    } catch (error) {
      toast.error('Failed to submit. Try again!');
    } finally {
      setLoading(false);
    }
  };

  // ─── Success Screen ────────────────────────
  if (successData) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden">
          <div className="bg-gradient-to-br from-green-400 to-green-600 p-8 text-white text-center">
            <div className="text-7xl mb-4 animate-bounce">🎉</div>
            <h2 className="text-2xl font-bold mb-1">Request Submitted!</h2>
            <p className="text-green-100">We'll contact you soon</p>
          </div>
          <div className="p-6">
            <div className="bg-gray-50 rounded-2xl p-4 mb-5 space-y-2">
              <p className="text-xs font-bold text-gray-400 uppercase mb-3">Donation Details</p>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Tracking Code</span>
                <span className="font-bold font-mono text-orange-500">{successData.trackingCode}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Items</span>
                <span className="font-semibold text-gray-800">{successData.items?.length} items</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Status</span>
                <span className="font-semibold text-yellow-600">⏳ Pending Review</span>
              </div>
            </div>
            <div className="bg-orange-50 rounded-xl p-4 mb-5">
              <p className="text-orange-700 text-sm font-medium">
                📌 Save your tracking code: <span className="font-bold">{successData.trackingCode}</span>
              </p>
              <p className="text-orange-600 text-xs mt-1">
                We'll call you within 24 hours to schedule pickup!
              </p>
            </div>
            <div className="space-y-2">
              <Link
                href="/item-donation"
                className="block w-full bg-orange-500 text-white py-3 rounded-xl font-bold text-center hover:bg-orange-600 transition-colors"
              >
                View My Donations 📦
              </Link>
              <Link
                href="/dashboard"
                className="block w-full bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold text-center hover:bg-gray-200 transition-colors"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/item-donation" className="text-gray-500 hover:text-gray-700 p-1">
            ← Back
          </Link>
          <div>
            <h1 className="font-bold text-gray-800">Donate Items</h1>
            <p className="text-xs text-gray-500">Step {currentStep} of {STEPS.length}</p>
          </div>
        </div>

        {/* Progress */}
        <div className="max-w-2xl mx-auto px-4 pb-3">
          <div className="flex items-center gap-2">
            {STEPS.map((step, i) => (
              <div key={step.number} className="flex items-center flex-1">
                <div className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                  currentStep > step.number  ? 'bg-green-500 text-white' :
                  currentStep === step.number ? 'bg-orange-500 text-white shadow-md' :
                                               'bg-gray-200 text-gray-400'
                )}>
                  {currentStep > step.number ? '✓' : step.number}
                </div>
                <p className={cn(
                  'ml-1 text-xs font-medium hidden sm:block',
                  currentStep >= step.number ? 'text-gray-700' : 'text-gray-400'
                )}>
                  {step.label}
                </p>
                {i < STEPS.length - 1 && (
                  <div className={cn(
                    'flex-1 h-1 mx-2 rounded-full transition-all',
                    currentStep > step.number ? 'bg-green-400' : 'bg-gray-200'
                  )} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">

        {/* STEP 1: Add Items */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-1">
                What would you like to donate? 📦
              </h2>
              <p className="text-gray-500 text-sm mb-5">
                Add all items you want to donate
              </p>

              {/* Item Name */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Item Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Winter Jacket, Textbooks, Laptop..."
                    value={newItem.name}
                    onChange={(e) => setNewItem(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all text-sm"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {itemCategories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setNewItem(prev => ({ ...prev, category: cat.id }))}
                        className={cn(
                          'p-2 rounded-xl border-2 text-center transition-all cursor-pointer',
                          newItem.category === cat.id
                            ? 'border-orange-500 bg-orange-50'
                            : 'border-gray-200 hover:border-orange-300'
                        )}
                      >
                        <p className="text-xl mb-0.5">{cat.emoji}</p>
                        <p className="text-xs text-gray-600 font-medium">{cat.label}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quantity & Condition */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Quantity
                    </label>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setNewItem(prev => ({ ...prev, quantity: Math.max(1, prev.quantity - 1) }))}
                        className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-orange-100 transition-colors cursor-pointer font-bold text-xl flex items-center justify-center"
                      >
                        −
                      </button>
                      <span className="text-2xl font-bold text-orange-500 min-w-[2rem] text-center">
                        {newItem.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setNewItem(prev => ({ ...prev, quantity: prev.quantity + 1 }))}
                        className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-orange-100 transition-colors cursor-pointer font-bold text-xl flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Condition
                    </label>
                    <div className="space-y-1">
                      {conditions.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setNewItem(prev => ({ ...prev, condition: c.id }))}
                          className={cn(
                            'w-full flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm transition-all cursor-pointer',
                            newItem.condition === c.id
                              ? 'border-orange-500 bg-orange-50 text-orange-700'
                              : 'border-gray-200 text-gray-600 hover:border-orange-300'
                          )}
                        >
                          <span>{c.emoji}</span>
                          <span className="font-medium">{c.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Description (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Size, color, brand, any details..."
                    value={newItem.description}
                    onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all text-sm"
                  />
                </div>

                {/* Add Button */}
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="w-full py-3 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600 transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>+</span>
                  <span>Add This Item</span>
                </button>
              </div>
            </div>

            {/* Added Items */}
            {items.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <h3 className="font-bold text-gray-800 mb-3">
                  Items to Donate ({items.length})
                </h3>
                <div className="space-y-2">
                  {items.map((item) => {
                    const cat = itemCategories.find(c => c.id === item.category);
                    const con = conditions.find(c => c.id === item.condition);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-3 bg-orange-50 rounded-xl border border-orange-100"
                      >
                        <span className="text-2xl flex-shrink-0">{cat?.emoji || '📦'}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-800 text-sm">
                            {item.quantity}x {item.name}
                          </p>
                          <p className="text-xs text-gray-400">
                            {cat?.label} • {con?.emoji} {con?.label}
                            {item.description && ` • ${item.description}`}
                          </p>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-red-400 hover:text-red-600 cursor-pointer p-1 text-lg flex-shrink-0"
                        >
                          ✕
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: Pickup Details */}
        {currentStep === 2 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-gray-800 mb-1">
                Pickup Details 📍
              </h2>
              <p className="text-gray-500 text-sm">
                Where should we pick up your items?
              </p>
            </div>

            {/* Pickup Toggle */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
              <div>
                <p className="font-semibold text-gray-700 text-sm">Home Pickup</p>
                <p className="text-xs text-gray-400">
                  We come to your door to collect items
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickup(prev => ({ ...prev, isPickupNeeded: !prev.isPickupNeeded }))}
                className={cn(
                  'w-12 h-6 rounded-full transition-all cursor-pointer relative',
                  pickup.isPickupNeeded ? 'bg-orange-500' : 'bg-gray-300'
                )}
              >
                <span className={cn(
                  'absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all',
                  pickup.isPickupNeeded ? 'left-6' : 'left-0.5'
                )} />
              </button>
            </div>

            {!pickup.isPickupNeeded && (
              <div className="p-3 bg-blue-50 rounded-xl border border-blue-200">
                <p className="text-blue-700 text-sm font-medium">
                  📦 Drop-off available at our collection centers in major cities.
                  We'll share the nearest center address after submission.
                </p>
              </div>
            )}

            {/* Address Fields */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Street Address <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="House no, street, area, landmark..."
                value={pickup.address}
                onChange={(e) => setPickup(prev => ({ ...prev, address: e.target.value }))}
                className={cn(
                  'w-full px-4 py-3 rounded-xl border-2 text-gray-800 placeholder-gray-400 focus:outline-none transition-all text-sm',
                  errors.address
                    ? 'border-red-400 bg-red-50'
                    : 'border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white'
                )}
              />
              {errors.address && <p className="text-xs text-red-500 mt-1">⚠️ {errors.address}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  City <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Mumbai"
                  value={pickup.city}
                  onChange={(e) => setPickup(prev => ({ ...prev, city: e.target.value }))}
                  className={cn(
                    'w-full px-4 py-3 rounded-xl border-2 text-gray-800 placeholder-gray-400 focus:outline-none transition-all text-sm',
                    errors.city
                      ? 'border-red-400 bg-red-50'
                      : 'border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white'
                  )}
                />
                {errors.city && <p className="text-xs text-red-500 mt-1">⚠️ {errors.city}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Pincode
                </label>
                <input
                  type="text"
                  placeholder="400001"
                  value={pickup.pincode}
                  onChange={(e) => setPickup(prev => ({ ...prev, pincode: e.target.value }))}
                  maxLength={6}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                State <span className="text-red-500">*</span>
              </label>
              <select
                value={pickup.state}
                onChange={(e) => setPickup(prev => ({ ...prev, state: e.target.value }))}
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
              {errors.state && <p className="text-xs text-red-500 mt-1">⚠️ {errors.state}</p>}
            </div>

            {/* Pickup Date & Time */}
            {pickup.isPickupNeeded && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Preferred Pickup Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={pickup.pickupDate}
                    onChange={(e) => setPickup(prev => ({ ...prev, pickupDate: e.target.value }))}
                    min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                    className={cn(
                      'w-full px-4 py-3 rounded-xl border-2 text-gray-800 focus:outline-none transition-all text-sm',
                      errors.pickupDate
                        ? 'border-red-400 bg-red-50'
                        : 'border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white'
                    )}
                  />
                  {errors.pickupDate && (
                    <p className="text-xs text-red-500 mt-1">⚠️ {errors.pickupDate}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Preferred Time Slot
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {timeSlots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setPickup(prev => ({ ...prev, pickupTimeSlot: slot }))}
                        className={cn(
                          'py-2 px-3 rounded-xl border-2 text-sm font-medium transition-all cursor-pointer',
                          pickup.pickupTimeSlot === slot
                            ? 'border-orange-500 bg-orange-50 text-orange-700'
                            : 'border-gray-200 text-gray-600 hover:border-orange-300'
                        )}
                      >
                        🕒 {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* NGO Preference */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Preferred NGO (Optional)
              </label>
              <input
                type="text"
                placeholder="Leave blank for any available NGO"
                value={pickup.ngoName}
                onChange={(e) => setPickup(prev => ({ ...prev, ngoName: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all text-sm"
              />
            </div>

            {/* Note */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Additional Note (Optional)
              </label>
              <textarea
                placeholder="Any special instructions for pickup..."
                value={pickup.donorNote}
                onChange={(e) => setPickup(prev => ({ ...prev, donorNote: e.target.value }))}
                rows={3}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all text-sm resize-none"
              />
            </div>
          </div>
        )}

        {/* STEP 3: Review */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-5">
                Review Your Donation 👀
              </h2>

              {/* Items Summary */}
              <div className="mb-4">
                <h3 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <span>📦</span> Items ({items.length})
                </h3>
                <div className="space-y-2">
                  {items.map((item) => {
                    const cat = itemCategories.find(c => c.id === item.category);
                    const con = conditions.find(c => c.id === item.condition);
                    return (
                      <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <span className="text-xl">{cat?.emoji || '📦'}</span>
                        <div>
                          <p className="font-medium text-gray-800 text-sm">
                            {item.quantity}x {item.name}
                          </p>
                          <p className="text-xs text-gray-400">
                            {con?.label} condition
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Pickup Summary */}
              <div className="p-4 bg-orange-50 rounded-xl border border-orange-200 space-y-2">
                <h3 className="font-semibold text-orange-700 mb-2 flex items-center gap-2">
                  <span>📍</span> Pickup Details
                </h3>
                {[
                  { label: 'Address',  value: `${pickup.address}, ${pickup.city}, ${pickup.state}` },
                  { label: 'Method',   value: pickup.isPickupNeeded ? '🚚 Home Pickup' : '📦 Drop Off' },
                  { label: 'Date',     value: pickup.pickupDate ? new Date(pickup.pickupDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Flexible' },
                  { label: 'Time',     value: pickup.pickupTimeSlot || 'Flexible' },
                  { label: 'NGO',      value: pickup.ngoName || 'Any Available NGO' },
                ].map((info) => (
                  <div key={info.label} className="flex justify-between text-sm">
                    <span className="text-gray-500">{info.label}</span>
                    <span className="font-medium text-gray-800 text-right max-w-xs">{info.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Info Note */}
            <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
              <p className="text-blue-700 text-sm font-medium mb-1">ℹ️ What happens next?</p>
              <ul className="text-blue-600 text-xs space-y-1">
                <li>✓ We'll review your request within 24 hours</li>
                <li>✓ Our team will call to confirm pickup details</li>
                <li>✓ Items are sorted and delivered to verified NGOs</li>
                <li>✓ You'll receive updates via notifications</li>
              </ul>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex gap-3 mt-6">
          {currentStep > 1 && (
            <button
              type="button"
              onClick={() => setCurrentStep(prev => prev - 1)}
              className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-colors cursor-pointer"
            >
              ← Previous
            </button>
          )}

          {currentStep < STEPS.length ? (
            <button
              type="button"
              onClick={nextStep}
              className="flex-1 py-3 rounded-xl bg-orange-500 text-white font-semibold hover:bg-orange-600 transition-colors cursor-pointer shadow-md"
            >
              Next Step →
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 py-3 rounded-xl bg-green-500 text-white font-bold hover:bg-green-600 transition-colors cursor-pointer shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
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
                <span>🎉 Submit Donation</span>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}