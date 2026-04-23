'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import toast from 'react-hot-toast';
import Input from '@/components/ui/Input';

import Button from '@/components/ui/Button';


export default function LoginPage() {
  const router = useRouter();

  // Form State
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Handle Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Validate Form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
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
      const result = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false,
      });

      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success('Welcome back! 🎉');
        router.push('/dashboard');
        router.refresh();
      }

    } catch (error) {
      toast.error('Something went wrong. Try again!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br 
                    from-orange-50 via-white to-orange-50 
                    flex items-center justify-center p-4">
      
      <div className="w-full max-w-md">
        
        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl p-8">
          
          {/* Header */}
          <div className="text-center mb-8">
            <div className="text-5xl mb-3">🤝</div>
            <h1 className="text-2xl font-bold text-gray-800">
              Welcome Back!
            </h1>
            <p className="text-gray-500 mt-1">
              Sign in to continue helping
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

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

            {/* Password */}
            <div>
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => handleChange({
                  target: { name: 'password', value: e.target.value }
                })}
                error={errors.password}
                required
                icon={<span>🔒</span>}
              />
              
              {/* Show/Hide Password */}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="mt-1 text-sm text-orange-500 
                           hover:text-orange-600 cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? '🙈 Hide password' : '👁️ Show password'}
              </button>
            </div>

            {/* Forgot Password */}
            <div className="text-right">
              <Link 
                href="/forgot-password"
                className="text-sm text-orange-500 hover:text-orange-600"
              >
                Forgot password?
              </Link>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              loading={loading}
              fullWidth
              size="lg"
            >
              {loading ? 'Signing in...' : 'Sign In 🚀'}
            </Button>

          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-gray-400 text-sm">or</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Register Link */}
          <p className="text-center text-gray-600">
            Don't have an account?{' '}
            <Link 
              href="/register"
              className="text-orange-500 font-semibold 
                         hover:text-orange-600"
            >
              Create Account
            </Link>
          </p>

        </div>

        {/* Bottom Text */}
        <p className="text-center text-gray-400 text-sm mt-6">
          🤝 Helping Hand • Connecting Hearts
        </p>

      </div>
    </div>
  );
}