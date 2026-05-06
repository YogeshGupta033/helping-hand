'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function AdminLoginPage() {
  const router = useRouter();
  const [formData, setFormData]   = useState({ email: '', password: '' });
  const [loading, setLoading]     = useState(false);
  const [showPass, setShowPass]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      toast.error('Please fill all fields!');
      return;
    }

    setLoading(true);
    try {
      const result = await signIn('credentials', {
        email:    formData.email,
        password: formData.password,
        redirect: false,
      });

      if (result?.error) {
        toast.error('Invalid credentials!');
        return;
      }

      // Check if user is admin
      const sessionRes = await fetch('/api/auth/session');
      const session    = await sessionRes.json();

      if (session?.user?.role !== 'admin') {
        toast.error('⛔ Admin access required!');
        await signIn('credentials', { redirect: false }); // clear
        return;
      }

      toast.success('Welcome Admin! 🛡️');
      router.push('/admin');
      router.refresh();

    } catch (error) {
      toast.error('Something went wrong!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">

      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-500/5   rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative">

        {/* Card */}
        <div className="bg-gray-900 rounded-3xl border border-gray-800 shadow-2xl overflow-hidden">

          {/* Header */}
          <div className="bg-gradient-to-r from-gray-900 to-gray-800 px-8 py-8 text-center border-b border-gray-800">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-500 to-orange-600 rounded-3xl shadow-xl shadow-orange-500/25 mb-5">
              <span className="text-4xl">🛡️</span>
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">
              Admin Portal
            </h1>
            <p className="text-gray-400 text-sm">
              Helping Hand • Restricted Access
            </p>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-red-400 text-xs font-semibold">
                AUTHORIZED PERSONNEL ONLY
              </span>
            </div>
          </div>

          {/* Form */}
          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-400 mb-2">
                  Admin Email
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                    📧
                  </span>
                  <input
                    type="email"
                    placeholder="admin@helpinghand.com"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full pl-11 pr-4 py-3.5 bg-gray-800 border border-gray-700 rounded-xl text-gray-200 placeholder-gray-600 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 transition-all text-sm"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-400 mb-2">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                    🔒
                  </span>
                  <input
                    type={showPass ? 'text' : 'password'}
                    placeholder="Enter admin password"
                    value={formData.password}
                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    className="w-full pl-11 pr-12 py-3.5 bg-gray-800 border border-gray-700 rounded-xl text-gray-200 placeholder-gray-600 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 transition-all text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 cursor-pointer text-sm"
                  >
                    {showPass ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl font-bold text-base hover:from-orange-600 hover:to-orange-700 transition-all cursor-pointer shadow-lg shadow-orange-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <span>🛡️</span>
                    <span>Access Admin Panel</span>
                  </>
                )}
              </button>
            </form>

            {/* Security Notice */}
            <div className="mt-6 p-4 bg-yellow-500/5 border border-yellow-500/20 rounded-xl">
              <p className="text-yellow-400/80 text-xs text-center leading-relaxed">
                ⚠️ All admin actions are logged and monitored.
                Unauthorized access attempts will be reported.
              </p>
            </div>

            {/* Back Link */}
            <div className="text-center mt-5">
              <a
                href="/login"
                className="text-gray-500 hover:text-gray-300 text-sm transition-colors"
              >
                ← Back to Regular Login
              </a>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-gray-700 text-xs mt-5">
          🤝 Helping Hand Admin Portal • Secure Access
        </p>
      </div>
    </div>
  );
}