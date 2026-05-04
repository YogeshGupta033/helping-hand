'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const roles = [
  { id: 'user',      title: 'General Public', emoji: '👤', description: 'Request help, donate & support NGOs'    },
  { id: 'volunteer', title: 'Volunteer',       emoji: '🧑‍🤝‍🧑', description: 'Help people in need directly'   },
  { id: 'ngo',       title: 'NGO / Trust',     emoji: '🏢', description: 'Manage your organization & campaigns' },
];

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep]               = useState(1);
  const [selectedRole, setSelectedRole] = useState('');
  const [loading, setLoading]         = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors]           = useState({});

  const [formData, setFormData] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    phone: '', ngoName: '', registrationNumber: '',
  });

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim())       newErrors.name     = 'Name is required';
    if (!formData.email)             newErrors.email    = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Please enter valid email';
    if (!formData.password)          newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    if (selectedRole === 'ngo' && !formData.ngoName.trim()) newErrors.ngoName = 'NGO name is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    try {
      const response = await axios.post('/api/auth/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: selectedRole,
        phone: formData.phone,
        ngoName: formData.ngoName,
        registrationNumber: formData.registrationNumber,
      });
      if (response.data.success) {
        toast.success('Account created! Please login 🎉');
        router.push('/login');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  // STEP 1: Role Selection
  if (step === 1) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 flex items-center justify-center p-4">
        <div className="w-full max-w-lg">
          <div className="bg-white rounded-3xl shadow-xl p-8">

            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-500 rounded-2xl shadow-md mb-4">
                <span className="text-3xl">🤝</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-800">Join Helping Hand</h1>
              <p className="text-gray-500 mt-1">Who are you? Select your role</p>
            </div>

            <div className="space-y-3">
              {roles.map((role) => (
                <button
                  key={role.id}
                  onClick={() => setSelectedRole(role.id)}
                  className={cn(
                    'w-full p-4 rounded-2xl border-2 text-left transition-all duration-200 flex items-center gap-4 cursor-pointer',
                    selectedRole === role.id
                      ? 'border-orange-500 bg-orange-50 shadow-md'
                      : 'border-gray-200 hover:border-orange-300 hover:bg-orange-50'
                  )}
                >
                  <span className="text-4xl">{role.emoji}</span>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800">{role.title}</h3>
                    <p className="text-sm text-gray-500">{role.description}</p>
                  </div>
                  {selectedRole === role.id && <span className="text-orange-500 text-xl">✅</span>}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                if (!selectedRole) { toast.error('Please select your role!'); return; }
                setStep(2);
              }}
              className="w-full mt-6 bg-orange-500 text-white py-3 rounded-xl font-bold hover:bg-orange-600 transition-colors cursor-pointer shadow-md"
            >
              Continue →
            </button>

            <p className="text-center text-gray-600 text-sm mt-4">
              Already have an account?{' '}
              <Link href="/login" className="text-orange-500 font-bold">Sign In</Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // STEP 2: Registration Form
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-xl p-8">

          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <button onClick={() => setStep(1)} className="text-gray-400 hover:text-gray-600 cursor-pointer p-1">
              ←
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-800">Create Account</h1>
              <p className="text-sm text-gray-500">
                Joining as{' '}
                <span className="text-orange-500 font-semibold">
                  {roles.find(r => r.id === selectedRole)?.title}
                </span>
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Name */}
            <FormField label="Full Name" required error={errors.name}>
              <FieldInput icon="👤" type="text" placeholder="Yogesh Kumar" value={formData.name} onChange={(v) => handleChange('name', v)} error={errors.name} />
            </FormField>

            {/* Email */}
            <FormField label="Email Address" required error={errors.email}>
              <FieldInput icon="📧" type="email" placeholder="you@example.com" value={formData.email} onChange={(v) => handleChange('email', v)} error={errors.email} />
            </FormField>

            {/* Phone */}
            <FormField label="Phone Number">
              <FieldInput icon="📱" type="tel" placeholder="+91 98765 43210" value={formData.phone} onChange={(v) => handleChange('phone', v)} />
            </FormField>

            {/* NGO Fields */}
            {selectedRole === 'ngo' && (
              <>
                <FormField label="NGO Name" required error={errors.ngoName}>
                  <FieldInput icon="🏢" type="text" placeholder="Your NGO Name" value={formData.ngoName} onChange={(v) => handleChange('ngoName', v)} error={errors.ngoName} />
                </FormField>
                <FormField label="Registration Number">
                  <FieldInput icon="📄" type="text" placeholder="NGO Registration Number" value={formData.registrationNumber} onChange={(v) => handleChange('registrationNumber', v)} />
                </FormField>
              </>
            )}

            {/* Password */}
            <FormField label="Password" required error={errors.password}>
              <FieldInput icon="🔒" type={showPassword ? 'text' : 'password'} placeholder="Min 6 characters" value={formData.password} onChange={(v) => handleChange('password', v)} error={errors.password} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="mt-1 text-xs text-orange-500 cursor-pointer">
                {showPassword ? '🙈 Hide' : '👁️ Show'} password
              </button>
            </FormField>

            {/* Confirm Password */}
            <FormField label="Confirm Password" required error={errors.confirmPassword}>
              <FieldInput icon="🔐" type="password" placeholder="Repeat your password" value={formData.confirmPassword} onChange={(v) => handleChange('confirmPassword', v)} error={errors.confirmPassword} />
            </FormField>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 text-white py-3 rounded-xl font-bold hover:bg-orange-600 transition-colors cursor-pointer shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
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
                'Create Account 🎉'
              )}
            </button>
          </form>

          <p className="text-center text-gray-600 text-sm mt-4">
            Already have an account?{' '}
            <Link href="/login" className="text-orange-500 font-bold">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Helper Components ──────────────────────────
function FormField({ label, required, error, children }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-500">⚠️ {error}</p>}
    </div>
  );
}

function FieldInput({ icon, type, placeholder, value, onChange, error }) {
  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{icon}</span>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          'w-full pl-10 pr-4 py-3 rounded-xl border-2 text-gray-800 placeholder-gray-400 focus:outline-none transition-all duration-200 text-sm',
          error
            ? 'border-red-400 bg-red-50 focus:border-red-500'
            : 'border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white'
        )}
      />
    </div>
  );
}