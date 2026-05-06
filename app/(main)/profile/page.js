'use client';

import { useRef, useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { cn } from '@/lib/utils';

// ─────────────────────────────────────────────
// Role Config
// ─────────────────────────────────────────────
const roleConfig = {
  user: {
    label: 'General Public',
    color: 'bg-blue-500',
    emoji: '👤',
  },
  volunteer: {
    label: 'Volunteer',
    color: 'bg-green-500',
    emoji: '🧑‍🤝‍🧑',
  },
  ngo: {
    label: 'NGO',
    color: 'bg-purple-500',
    emoji: '🏢',
  },
  admin: {
    label: 'Admin',
    color: 'bg-red-500',
    emoji: '🛡️',
  },
};

// ─────────────────────────────────────────────
// Tabs
// ─────────────────────────────────────────────
const tabs = [
  { id: 'overview', label: 'Overview', emoji: '👤' },
  { id: 'requests', label: 'Requests', emoji: '🆘' },
  { id: 'donations', label: 'Donations', emoji: '💰' },
  { id: 'settings', label: 'Settings', emoji: '⚙️' },
];

export default function ProfilePage() {
  const { status, update } = useSession();
  const router = useRouter();

  // ───────────────────────────────────────────
  // States
  // ───────────────────────────────────────────
  const [activeTab, setActiveTab] = useState('overview');
  const [editing, setEditing] = useState(false);

  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [avatarLoading, setAvatarLoading] = useState(false);

  const avatarInputRef = useRef(null);

  const [profileData, setProfileData] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    bio: '',
    location: {
      city: '',
      state: '',
    },
  });

  // ───────────────────────────────────────────
  // Auth Check
  // ───────────────────────────────────────────
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }

    if (status === 'authenticated') {
      fetchProfile();
    }
  }, [status]);

  // ───────────────────────────────────────────
  // Fetch Profile
  // ───────────────────────────────────────────
  const fetchProfile = async () => {
    try {
      setPageLoading(true);

      const response = await axios.get('/api/user/profile');

      if (response.data.success) {
        const user = response.data.user;

        setProfileData(user);

        setFormData({
          name: user.name || '',
          phone: user.phone || '',
          bio: user.bio || '',
          location: {
            city: user.location?.city || '',
            state: user.location?.state || '',
          },
        });
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to load profile');
    } finally {
      setPageLoading(false);
    }
  };

  // ───────────────────────────────────────────
  // Update Profile
  // ───────────────────────────────────────────
  const handleUpdate = async () => {
    if (!formData.name.trim()) {
      toast.error('Name is required');
      return;
    }

    try {
      setLoading(true);

      const response = await axios.patch(
        '/api/user/profile',
        formData
      );

      if (response.data.success) {
        setProfileData(response.data.user);

        toast.success('Profile updated successfully ✅');

        setEditing(false);

        await update();
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  // ───────────────────────────────────────────
  // Upload Avatar
  // ───────────────────────────────────────────
  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be less than 2MB');
      return;
    }

    try {
      setAvatarLoading(true);

      const uploadData = new FormData();
      uploadData.append('file', file);

      const response = await axios.post(
        '/api/user/avatar',
        uploadData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.data.success) {
        setProfileData((prev) => ({
          ...prev,
          avatar: response.data.avatarUrl,
        }));

        toast.success('Profile photo updated 📸');

        await update();
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to upload photo');
    } finally {
      setAvatarLoading(false);
    }
  };

  // ───────────────────────────────────────────
  // Helpers
  // ───────────────────────────────────────────
  const getInitials = (name) => {
    if (!name) return 'U';

    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // ───────────────────────────────────────────
  // Loading
  // ───────────────────────────────────────────
  if (status === 'loading' || pageLoading) {
    return <ProfileSkeleton />;
  }

  if (!profileData) {
    return <ProfileSkeleton />;
  }

  const badge =
    roleConfig[profileData.role] || roleConfig.user;

  return (
    <div className="min-h-screen bg-gray-100">

      {/* HEADER */}
      <div className="bg-white shadow-sm">

        {/* COVER */}
        <div className="h-40 bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600" />

        {/* CONTENT */}
        <div className="max-w-5xl mx-auto px-4 pb-6">

          {/* TOP SECTION */}
          <div className="flex flex-col sm:flex-row gap-5 -mt-14">

            {/* AVATAR */}
            <div className="relative">

              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />

              <div className="w-32 h-32 rounded-3xl overflow-hidden border-4 border-white bg-orange-500 flex items-center justify-center text-white text-3xl font-bold shadow-xl">

                {profileData.avatar ? (
                  <img
                    src={profileData.avatar}
                    alt="avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  getInitials(profileData.name)
                )}

                {avatarLoading && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
              </div>

              <button
                onClick={() =>
                  avatarInputRef.current?.click()
                }
                className="absolute bottom-0 right-0 w-10 h-10 rounded-xl bg-orange-500 text-white shadow-lg"
              >
                📷
              </button>
            </div>

            {/* INFO */}
            <div className="flex-1 pt-3">

              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-3xl font-bold text-gray-800">
                  {profileData.name}
                </h1>

                <span
                  className={cn(
                    'px-3 py-1 rounded-full text-xs font-bold text-white',
                    badge.color
                  )}
                >
                  {badge.emoji} {badge.label}
                </span>
              </div>

              <p className="text-gray-500 mt-2">
                {profileData.bio ||
                  'No bio added yet'}
              </p>

              {(profileData.location?.city ||
                profileData.location?.state) && (
                <p className="text-sm text-gray-400 mt-2">
                  📍{' '}
                  {[
                    profileData.location?.city,
                    profileData.location?.state,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              )}

              {/* ACTION BUTTONS */}
              <div className="flex gap-3 mt-5">

                {editing ? (
                  <>
                    <button
                      onClick={() => setEditing(false)}
                      className="px-5 py-3 rounded-2xl border-2 border-gray-200 font-semibold"
                    >
                      Cancel
                    </button>

                    <button
                      onClick={handleUpdate}
                      disabled={loading}
                      className="px-5 py-3 rounded-2xl bg-orange-500 text-white font-bold"
                    >
                      {loading
                        ? 'Saving...'
                        : 'Save Changes'}
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setEditing(true)}
                    className="px-6 py-3 rounded-2xl bg-orange-500 text-white font-bold shadow-md"
                  >
                    ✏️ Edit Profile
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* STATS */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">

            <StatCard
              emoji="🆘"
              count={profileData.stats?.totalRequests || 0}
              label="Requests"
            />

            <StatCard
              emoji="💰"
              count={profileData.stats?.totalDonations || 0}
              label="Donations"
            />

            <StatCard
              emoji="📝"
              count={profileData.stats?.totalPosts || 0}
              label="Posts"
            />
          </div>

          {/* TABS */}
          <div className="flex gap-3 overflow-x-auto mt-8 pb-2">

            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() =>
                  setActiveTab(tab.id)
                }
                className={cn(
                  'px-5 py-3 rounded-2xl whitespace-nowrap font-semibold transition-all',
                  activeTab === tab.id
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-100 text-gray-500'
                )}
              >
                {tab.emoji} {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="max-w-5xl mx-auto p-4">

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* ABOUT */}
            <div className="bg-white rounded-3xl p-6 shadow-sm">

              <h2 className="text-xl font-bold mb-5">
                👤 About Me
              </h2>

              <div className="space-y-4">

                <InfoRow
                  label="Email"
                  value={profileData.email}
                />

                <InfoRow
                  label="Phone"
                  value={
                    profileData.phone ||
                    'Not Added'
                  }
                />

                <InfoRow
                  label="City"
                  value={
                    profileData.location?.city ||
                    'Not Added'
                  }
                />

                <InfoRow
                  label="State"
                  value={
                    profileData.location?.state ||
                    'Not Added'
                  }
                />
              </div>
            </div>

            {/* QUICK ACTIONS */}
            <div className="bg-white rounded-3xl p-6 shadow-sm">

              <h2 className="text-xl font-bold mb-5">
                ⚡ Quick Actions
              </h2>

              <div className="space-y-4">

                <Link
                  href="/my-requests"
                  className="block bg-orange-50 p-5 rounded-2xl"
                >
                  🆘 My Requests
                </Link>

                <Link
                  href="/dashboard"
                  className="block bg-blue-50 p-5 rounded-2xl"
                >
                  📝 Dashboard
                </Link>

                <Link
                  href="/help-requests"
                  className="block bg-green-50 p-5 rounded-2xl"
                >
                  🤝 Help Community
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Components
// ─────────────────────────────────────────────
function InfoRow({ label, value }) {
  return (
    <div>
      <p className="text-sm text-gray-400">
        {label}
      </p>

      <p className="font-semibold text-gray-800">
        {value}
      </p>
    </div>
  );
}

function StatCard({ emoji, count, label }) {
  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm text-center">
      <div className="text-4xl mb-3">{emoji}</div>

      <h3 className="text-3xl font-bold text-gray-800">
        {count}
      </h3>

      <p className="text-gray-500 mt-1">
        {label}
      </p>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="min-h-screen bg-gray-100 p-5">
      <div className="animate-pulse bg-white rounded-3xl h-96" />
    </div>
  );
}