'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

// Role Options
const roles = [
  {
    id: 'user',
    title: 'General Public',
    emoji: '👤',
    description: 'Request help, donate & support NGOs',
    color: 'blue',
  },
  {
    id: 'volunteer',
    title: 'Volunteer',
    emoji: '🧑‍🤝‍🧑',
    description: 'Help people in need directly',
    color: 'green',
  },
  {
    id: 'ngo',
    title: 'NGO / Trust',
    emoji: '🏢',
    description: 'Manage your organization & campaigns',
    color: 'orange',
  },
];

export default function RegisterPage() {
  const router = useRouter();

  // Steps: 1 = Role Selection, 2 = Fill Form
  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    ngoName: '',
    registrationNumber: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Handle Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Validate Form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (selectedRole === 'ngo' && !formData.ngoName.trim()) {
      newErrors.ngoName = 'NGO name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle Submit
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
      } else {
        toast.error(response.data.message || 'Registration failed');
      }

    } catch (error) {
      const message = error.response?.data?.message 
        || 'Something went wrong';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // STEP 1: Role Selection UI
  // ============================================
  if (step === 1) {
    return (
      <div className="min-h-screen bg-gradient-to-br 
                      from-orange-50 via-white to-orange-50 
                      flex items-center justify-center p-4">
        
        <div className="w-full max-w-lg">
          <div className="bg-white rounded-3xl shadow-xl p-8">
            
            {/* Header */}
            <div className="text-center mb-8">
              <div className="text-5xl mb-3">🤝</div>
              <h1 className="text-2xl font-bold text-gray-800">
                Join Helping Hand
              </h1>
              <p className="text-gray-500 mt-1">
                Who are you? Select your role
              </p>
            </div>

            {/* Role Cards */}
            <div className="space-y-4">
              {roles.map((role) => (
                <button
                  key={role.id}
                  onClick={() => setSelectedRole(role.id)}
                  className={`
                    w-full p-4 rounded-2xl border-2 
                    text-left transition-all duration-200
                    flex items-center gap-4
                    ${selectedRole === role.id
                      ? 'border-orange-500 bg-orange-50 shadow-md'
                      : 'border-gray-200 hover:border-orange-300 hover:bg-orange-50'
                    }
                  `}
                >
                  {/* Emoji */}
                  <span className="text-4xl">{role.emoji}</span>
                  
                  {/* Text */}
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">
                      {role.title}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {role.description}
                    </p>
                  </div>

                  {/* Check */}
                  {selectedRole === role.id && (
                    <span className="text-orange-500 text-xl">✅</span>
                  )}
                </button>
              ))}
            </div>

            {/* Next Button */}
            <Button
              onClick={() => {
                if (!selectedRole) {
                  toast.error('Please select your role!');
                  return;
                }
                setStep(2);
              }}
              fullWidth
              size="lg"
              className="mt-6"
            >
              Continue →
            </Button>

            {/* Login Link */}
            <p className="text-center text-gray-600 mt-4">
              Already have an account?{' '}
              <Link 
                href="/login"
                className="text-orange-500 font-semibold"
              >
                Sign In
              </Link>
            </p>

          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // STEP 2: Registration Form
  // ============================================
  return (
    <div className="min-h-screen bg-gradient-to-br 
                    from-orange-50 via-white to-orange-50 
                    flex items-center justify-center p-4">
      
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-xl p-8">

          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <button
              onClick={() => setStep(1)}
              className="text-gray-400 hover:text-gray-600 
                         transition-colors cursor-pointer"
            >
              ← Back
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                Create Account
              </h1>
              <p className="text-sm text-gray-500">
                Joining as{' '}
                <span className="text-orange-500 font-medium">
                  {roles.find(r => r.id === selectedRole)?.title}
                </span>
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Name */}
            <Input
              label="Full Name"
              placeholder="Yogesh Kumar"
              value={formData.name}
              onChange={(e) => handleChange({
                target: { name: 'name', value: e.target.value }
              })}
              error={errors.name}
              required
              icon={<span>👤</span>}
            />

            {/* Email */}
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={(e) => handleChange({
                target: { name: 'email', value: e.target.value }
              })}
              error={errors.email}
              required
              icon={<span>📧</span>}
            />

            {/* Phone */}
            <Input
              label="Phone Number"
              type="tel"
              placeholder="+91 98765 43210"
              value={formData.phone}
              onChange={(e) => handleChange({
                target: { name: 'phone', value: e.target.value }
              })}
              icon={<span>📱</span>}
            />

            {/* NGO Specific Fields */}
            {selectedRole === 'ngo' && (
              <>
                <Input
                  label="NGO Name"
                  placeholder="Your NGO Name"
                  value={formData.ngoName}
                  onChange={(e) => handleChange({
                    target: { name: 'ngoName', value: e.target.value }
                  })}
                  error={errors.ngoName}
                  required
                  icon={<span>🏢</span>}
                />

                <Input
                  label="Registration Number"
                  placeholder="NGO Registration Number"
                  value={formData.registrationNumber}
                  onChange={(e) => handleChange({
                    target: { 
                      name: 'registrationNumber', 
                      value: e.target.value 
                    }
                  })}
                  icon={<span>📄</span>}
                />
              </>
            )}

            {/* Password */}
            <div>
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Min 6 characters"
                value={formData.password}
                onChange={(e) => handleChange({
                  target: { name: 'password', value: e.target.value }
                })}
                error={errors.password}
                required
                icon={<span>🔒</span>}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="mt-1 text-sm text-orange-500 cursor-pointer"
              >
                {showPassword ? '🙈 Hide' : '👁️ Show'} password
              </button>
            </div>

            {/* Confirm Password */}
            <div>
              <Input
                label="Confirm Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Repeat your password"
                value={formData.confirmPassword}
                onChange={(e) => handleChange({
                  target: { 
                    name: 'confirmPassword', 
                    value: e.target.value 
                  }
                })}
                error={errors.confirmPassword}
                required
                icon={<span>🔐</span>}
              />
            </div>

            {/* Submit */}
            <Button
              type="submit"
              loading={loading}
              fullWidth
              size="lg"
              className="mt-2"
            >
              {loading ? 'Creating Account...' : 'Create Account 🎉'}
            </Button>

          </form>

          {/* Login Link */}
          <p className="text-center text-gray-600 mt-4">
            Already have an account?{' '}
            <Link 
              href="/login"
              className="text-orange-500 font-semibold"
            >
              Sign In
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}