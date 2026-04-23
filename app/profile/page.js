'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function ProfilePage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();

  const [activeTab, setActiveTab]   = useState('overview');
  const [editing, setEditing]       = useState(false);
  const [loading, setLoading]       = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [profileError, setProfileError] = useState(null);

  const [formData, setFormData] = useState({
    name:  '',
    phone: '',
    bio:   '',
    location: { city: '', state: '' },
  });

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login');
    if (status === 'authenticated')  fetchProfile();
  }, [status]);

  const fetchProfile = async () => {
    setLoading(true);
    setProfileError(null);
    try {
      const response = await axios.get('/api/user/profile');
      if (response.data.success) {
        const user = response.data.user;
        setProfileData(user);
        setFormData({
          name:  user.name  || '',
          phone: user.phone || '',
          bio:   user.bio   || '',
          location: {
            city:  user.location?.city  || '',
            state: user.location?.state || '',
          },
        });
      } else {
        setProfileError('Failed to load profile');
      }
    } catch (error) {
      setProfileError('Failed to load profile');
      console.error('Profile fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    setLoading(true);
    try {
      const response = await axios.patch('/api/user/profile', formData);
      if (response.data.success) {
        setProfileData(response.data.user);
        setEditing(false);
        toast.success('Profile updated! ✅');
        await update();
      } else {
        toast.error(response.data.message || 'Failed to update profile');
      }
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    const trimmed = name.trim();
    if (!trimmed) return 'U';
    return trimmed.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getRoleBadge = (role) => {
    const badges = {
      user:      { label: 'General Public', color: 'bg-blue-500',   emoji: '👤' },
      volunteer: { label: 'Volunteer',       color: 'bg-green-500',  emoji: '🧑‍🤝‍🧑' },
      ngo:       { label: 'NGO',             color: 'bg-purple-500', emoji: '🏢' },
      admin:     { label: 'Admin',           color: 'bg-red-500',    emoji: '🛡️' },
    };
    return badges[role] || badges.user;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-5xl mb-4">⏳</div>
          <p className="text-gray-500">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (profileError) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <p className="text-gray-500 mb-4">{profileError}</p>
          <button
            onClick={fetchProfile}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const badge = getRoleBadge(profileData.role);

  const tabs = [
    { id: 'overview',  label: 'Overview',  emoji: '👤' },
    { id: 'requests',  label: 'Requests',  emoji: '🆘' },
    { id: 'donations', label: 'Donations', emoji: '💰' },
    { id: 'settings',  label: 'Settings',  emoji: '⚙️' },
  ];

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Profile Header */}
      <div className="bg-white shadow-sm">

        {/* Cover Photo */}
        <div className="h-48 bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 relative overflow-hidden">
          <div className="absolute inset-0"
            style={{
              backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 1px, transparent 1px)',
              backgroundSize: '30px 30px'
            }}
          />
          <div className="absolute bottom-4 right-4">
            <button className="bg-white/20 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-white/30 transition-colors cursor-pointer">
              📷 Change Cover
            </button>
          </div>
        </div>

        {/* Profile Info */}
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-end gap-4 -mt-16 mb-4">

            {/* Avatar */}
            <div className="relative">
              <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-4xl border-4 border-white shadow-xl">
                {getInitials(profileData.name)}
              </div>
              <button className="absolute bottom-2 right-2 w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white text-sm hover:bg-orange-600 transition-colors cursor-pointer shadow-md">
                📷
              </button>
            </div>

            {/* Name & Role */}
            <div className="flex-1 pb-2">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-gray-800">
                  {profileData.name}
                </h1>
                <span className={cn('px-3 py-1 rounded-full text-xs font-bold text-white', badge.color)}>
                  {badge.emoji} {badge.label}
                </span>
                {profileData.isVerified && (
                  <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded-full text-xs font-bold">
                    ✓ Verified
                  </span>
                )}
              </div>
              <p className="text-gray-500 text-sm mt-1">
                {profileData.bio || 'No bio added yet'}
              </p>
              {(profileData.location?.city || profileData.location?.state) && (
                <p className="text-gray-400 text-xs mt-1">
                  📍 {[profileData.location.city, profileData.location.state].filter(Boolean).join(', ')}
                </p>
              )}
            </div>

            {/* Edit Button */}
            <div className="pb-2">
              {editing ? (
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditing(false)}
                    className="px-4 py-2 border-2 border-gray-200 rounded-xl text-gray-600 text-sm font-semibold hover:bg-gray-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUpdate}
                    disabled={loading}
                    className="px-4 py-2 bg-orange-500 text-white rounded-xl text-sm font-bold hover:bg-orange-600 cursor-pointer disabled:opacity-50"
                  >
                    {loading ? '⏳ Saving...' : '💾 Save'}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setEditing(true)}
                  className="px-5 py-2 border-2 border-orange-500 text-orange-500 rounded-xl text-sm font-bold hover:bg-orange-50 cursor-pointer transition-colors"
                >
                  ✏️ Edit Profile
                </button>
              )}
            </div>
          </div>

          {/* Stats Row */}
          <div className="flex gap-6 pb-4 border-b border-gray-100">
            {[
              { label: 'Requests', count: profileData.stats?.totalRequests || 0 },
              { label: 'Donations', count: profileData.stats?.totalDonations || 0 },
              { label: 'Posts',    count: profileData.stats?.totalPosts    || 0 },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="font-bold text-gray-800 text-xl">{stat.count}</p>
                <p className="text-gray-400 text-xs">{stat.label}</p>
              </div>
            ))}
            <div className="text-center">
              <p className="font-bold text-gray-800 text-xl">
                {new Date(profileData.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
              </p>
              <p className="text-gray-400 text-xs">Joined</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 py-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer',
                  activeTab === tab.id
                    ? 'bg-orange-500 text-white'
                    : 'text-gray-500 hover:bg-orange-50 hover:text-orange-500'
                )}
              >
                <span>{tab.emoji}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* About Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span>👤</span> About Me
              </h3>
              {editing ? (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-500 mb-1 block">Full Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border-2 border-gray-200 text-sm focus:outline-none focus:border-orange-400 bg-gray-50 focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 mb-1 block">Bio</label>
                    <textarea
                      value={formData.bio}
                      onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                      rows={3}
                      maxLength={200}
                      placeholder="Tell us about yourself..."
                      className="w-full px-3 py-2 rounded-xl border-2 border-gray-200 text-sm focus:outline-none focus:border-orange-400 bg-gray-50 focus:bg-white transition-all resize-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <InfoRow emoji="📧" label="Email"  value={profileData.email} />
                  <InfoRow emoji="📱" label="Phone"  value={profileData.phone || 'Not added'} />
                  <InfoRow emoji="📝" label="Bio"    value={profileData.bio   || 'No bio added'} />
                  <InfoRow emoji="📅" label="Joined" value={new Date(profileData.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} />
                </div>
              )}
            </div>

            {/* Location Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span>📍</span> Location
              </h3>
              {editing ? (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-500 mb-1 block">City</label>
                    <input
                      type="text"
                      value={formData.location.city}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        location: { ...prev.location, city: e.target.value }
                      }))}
                      placeholder="Your city"
                      className="w-full px-3 py-2 rounded-xl border-2 border-gray-200 text-sm focus:outline-none focus:border-orange-400 bg-gray-50 focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 mb-1 block">State</label>
                    <input
                      type="text"
                      value={formData.location.state}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        location: { ...prev.location, state: e.target.value }
                      }))}
                      placeholder="Your state"
                      className="w-full px-3 py-2 rounded-xl border-2 border-gray-200 text-sm focus:outline-none focus:border-orange-400 bg-gray-50 focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 mb-1 block">Phone</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 rounded-xl border-2 border-gray-200 text-sm focus:outline-none focus:border-orange-400 bg-gray-50 focus:bg-white transition-all"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <InfoRow emoji="🏙️" label="City"  value={profileData.location?.city  || 'Not added'} />
                  <InfoRow emoji="🗺️" label="State" value={profileData.location?.state || 'Not added'} />
                </div>
              )}
            </div>

            {/* Activity Stats */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:col-span-2">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span>📊</span> My Activity
              </h3>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { emoji: '🆘', label: 'Help Requests', count: profileData.stats?.totalRequests  || 0, color: 'bg-red-50    text-red-600',    href: '/my-requests'  },
                  { emoji: '💰', label: 'Donations',     count: profileData.stats?.totalDonations || 0, color: 'bg-green-50  text-green-600',  href: '/my-donations' },
                  { emoji: '📝', label: 'Posts',         count: profileData.stats?.totalPosts     || 0, color: 'bg-blue-50   text-blue-600',   href: '/dashboard'    },
                ].map((stat) => (
                  <Link
                    key={stat.label}
                    href={stat.href}
                    className={cn('p-4 rounded-xl text-center hover:shadow-md transition-shadow cursor-pointer', stat.color)}
                  >
                    <p className="text-3xl mb-1">{stat.emoji}</p>
                    <p className="text-2xl font-bold">{stat.count}</p>
                    <p className="text-sm font-medium">{stat.label}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Requests Tab */}
        {activeTab === 'requests' && (
          <div className="text-center py-10">
            <p className="text-gray-500 mb-4">View all your help requests</p>
            <Link
              href="/my-requests"
              className="inline-block bg-orange-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-orange-600 transition-colors"
            >
              Go to My Requests →
            </Link>
          </div>
        )}

        {/* Donations Tab */}
        {activeTab === 'donations' && (
          <div className="text-center py-10">
            <div className="text-5xl mb-4">💰</div>
            <p className="text-gray-500 mb-4">Donation history coming soon!</p>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-bold text-gray-800 mb-4">⚙️ Account Settings</h3>
            <div className="space-y-3">
              {[
                { emoji: '🔔', label: 'Notifications',      desc: 'Manage notification preferences'  },
                { emoji: '🔐', label: 'Change Password',     desc: 'Update your password'             },
                { emoji: '🎭', label: 'Privacy Settings',    desc: 'Control who sees your profile'    },
                { emoji: '🗑️', label: 'Delete Account',      desc: 'Permanently delete your account' },
              ].map((setting) => (
                <button
                  key={setting.label}
                  className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer text-left border border-gray-100"
                >
                  <span className="text-2xl">{setting.emoji}</span>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">{setting.label}</p>
                    <p className="text-xs text-gray-400">{setting.desc}</p>
                  </div>
                  <span className="ml-auto text-gray-400">→</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Helper Component ───────────────────────────
function InfoRow({ emoji, label, value }) {
  return (
    <div className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
      <span className="text-lg">{emoji}</span>
      <div>
        <p className="text-xs text-gray-400 font-medium">{label}</p>
        <p className="text-sm text-gray-700 font-medium">{value}</p>
      </div>
    </div>
  );
}