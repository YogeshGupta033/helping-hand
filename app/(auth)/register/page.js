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
  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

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
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Please enter valid email';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Min 6 characters';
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
        ...formData,
        role: selectedRole,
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

  // --- Common Layout Wrapper ---
  const PageWrapper = ({ children }) => (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-xl p-8">
            <center className="mb-6 pt-2">
                <img src="/logo/logo.png" alt="Logo" className="w-20 object-contain" />
            </center>
            {children}
        </div>
        <p className="text-center text-gray-400 text-xs mt-4">🤝 Helping Hand • Connecting Hearts</p>
      </div>
    </div>
  );
// STEP 1: Role Selection
if (step === 1) {
  return (
    <PageWrapper>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Join Us!</h1>
        <p className="text-gray-500 mt-1 text-sm">Select your role to get started</p>
      </div>

      {/* Increased vertical spacing between cards from space-y-3 to space-y-4 */}
    <center>
      <div className="space-y-4 w-[95%] mx-auto ">
        {roles.map((role) => (
          <button
            key={role.id}
            onClick={() => setSelectedRole(role.id)}
            className={cn(
              'w-full p-4  rounded-2xl border-2 text-left transition-all duration-200 flex items-center gap-4 cursor-pointer',
              selectedRole === role.id
                ? 'border-orange-500 bg-orange-50 shadow-sm'
                : 'border-gray-100 bg-gray-50 hover:border-orange-200'
            )}
          >
            <span className="text-3xl">{role.emoji}</span>
            <div className="flex-1">
              <h3 className="font-bold text-gray-800 text-sm">{role.title}</h3>
              <p className="text-[11px] text-gray-500 leading-tight">{role.description}</p>
            </div>
            {selectedRole === role.id && <span className="text-orange-500">✔</span>}
          <div> 
            <p>
              &nbsp;
            </p>
          </div>
          </button>
          
        ))}
      </div>
      </center>

      {/* mt-10 provides a larger gap between the last role and the button */}
     <div> 
            <p>
              &nbsp;
            </p>
          </div>
      <center className="mt-10">
          <button
              onClick={() => selectedRole ? setStep(2) : toast.error('Select a role')}
              className="min-w-[95%] h-12 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600 transition-all shadow-md cursor-pointer active:scale-95"
          >
              Continue →
          </button>
      </center>

      <p className="text-center text-gray-600 text-sm mt-8">
        Already have an account? <Link href="/login" className="text-orange-500 font-bold hover:underline">Sign In</Link>
      </p>
    </PageWrapper>
  );
}
  // STEP 2: Registration Form
  return (
    <PageWrapper>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => setStep(1)} className="text-gray-400 hover:text-orange-500 cursor-pointer">
          ← Back
        </button>
        <h1 className="text-xl font-bold text-gray-800">Create Account</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Full Name" required error={errors.name}>
          <FieldInput type="text" placeholder=" &nbsp; Yogesh Kumar" value={formData.name} onChange={(v) => handleChange('name', v)} error={errors.name} />
        </FormField>

        <FormField label="Email Address" required error={errors.email}>
          <FieldInput type="email" placeholder=" &nbsp; you@example.com" value={formData.email} onChange={(v) => handleChange('email', v)} error={errors.email} />
        </FormField>

        {selectedRole === 'ngo' && (
          <>
            <FormField label="NGO Name" required error={errors.ngoName}>
              <FieldInput type="text" placeholder=" &nbsp; NGO Name" value={formData.ngoName} onChange={(v) => handleChange('ngoName', v)} error={errors.ngoName} />
            </FormField>
          </>
        )}

        <FormField label="Password" required error={errors.password}>
          <div className="relative">
            <FieldInput type={showPassword ? 'text' : 'password'} placeholder=" &nbsp; Min 6 characters" value={formData.password} onChange={(v) => handleChange('password', v)} error={errors.password} />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-6 top-2 text-[10px] text-orange-500 font-bold uppercase">
               {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </FormField>

        <FormField label="Confirm Password" required error={errors.confirmPassword}>
          <FieldInput type="password" placeholder=" &nbsp; Repeat password" value={formData.confirmPassword} onChange={(v) => handleChange('confirmPassword', v)} error={errors.confirmPassword} />
        </FormField>

        <center>
          <button
            type="submit"
            disabled={loading}
            className="min-w-[95%] h-10 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600 transition-all disabled:opacity-50 shadow-md flex items-center justify-center gap-2 mt-4 cursor-pointer"
          >
            {loading ? 'Creating...' : 'Create Account 🚀'}
          </button>
        </center>
      </form>

      <p className="text-center text-gray-600 text-sm mt-6">
        Already have an account? <Link href="/login" className="text-orange-500 font-bold">Sign In</Link>
      </p>
    </PageWrapper>
  );
}

// ── Shared Sub-Components ──────────────────────────
function FormField({ label, required, error, children }) {
  return (
    <div className="w-full">
      <label className="block text-sm font-semibold text-gray-700 mb-1 ml-4">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 ml-5 text-[10px] text-red-500">⚠️ {error}</p>}
    </div>
  );
}

function FieldInput({ type, placeholder, value, onChange, error }) {
  return (
    <center>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "min-w-[90%] h-9 px-4 py-3 rounded-xl border-2 text-gray-800 placeholder-gray-400 focus:outline-none transition-all duration-200 text-sm",
          error
            ? "border-red-400 bg-red-50 focus:border-red-500"
            : "border-gray-200 bg-gray-50 focus:border-orange-400 focus:bg-white",
        )}
      />
    </center>
  );
}