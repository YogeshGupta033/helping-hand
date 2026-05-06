'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const roles = [
  { id: 'all',       label: 'All'        },
  { id: 'user',      label: 'Public'     },
  { id: 'volunteer', label: 'Volunteers' },
  { id: 'ngo',       label: 'NGOs'       },
  { id: 'admin',     label: 'Admins'     },
];

export default function AdminUsersPage() {
  const [users, setUsers]               = useState([]);
  const [loading, setLoading]           = useState(true);
  const [selectedRole, setSelectedRole] = useState('all');
  const [searchQuery, setSearchQuery]   = useState('');
  const [pagination, setPagination]     = useState({});
  const [actionLoading, setActionLoading] = useState('');

  useEffect(() => { fetchUsers(); }, [selectedRole]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedRole !== 'all') params.set('role', selectedRole);
      if (searchQuery.trim())     params.set('search', searchQuery.trim());
      params.set('limit', '25');

      const res = await axios.get(`/api/admin/users?${params}`);
      if (res.data.success) {
        setUsers(res.data.users);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (userId, updates, label) => {
    setActionLoading(userId + label);
    try {
      const res = await axios.patch(`/api/admin/users/${userId}`, updates);
      if (res.data.success) {
        setUsers(prev => prev.map(u => u._id === userId ? res.data.user : u));
        toast.success(`✅ ${label}`);
      }
    } catch {
      toast.error('Action failed');
    } finally {
      setActionLoading('');
    }
  };

  const deleteUser = async (userId, name) => {
    if (!confirm(`⚠️ Delete "${name}"? This CANNOT be undone!`)) return;
    setActionLoading(userId + 'del');
    try {
      await axios.delete(`/api/admin/users/${userId}`);
      setUsers(prev => prev.filter(u => u._id !== userId));
      toast.success('User deleted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setActionLoading('');
    }
  };

  const timeAgo = (date) => {
    const d = Math.floor((new Date() - new Date(date)) / 86400000);
    if (d === 0) return 'Today';
    if (d === 1) return 'Yesterday';
    if (d < 30)  return `${d}d ago`;
    return `${Math.floor(d / 30)}mo ago`;
  };

  return (
    <div className="p-6 space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">👥 User Management</h1>
          <p className="text-gray-400 text-sm mt-1">
            {pagination.total || users.length} total users
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <form
            onSubmit={(e) => { e.preventDefault(); fetchUsers(); }}
            className="flex-1 flex gap-2"
          >
            <input
              type="text"
              placeholder="🔍 Search name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-xl bg-gray-800 border border-gray-700 text-gray-200 placeholder-gray-500 focus:outline-none focus:border-orange-500 text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-orange-500 text-white rounded-xl font-semibold hover:bg-orange-600 transition-colors text-sm cursor-pointer"
            >
              Search
            </button>
          </form>

          <div className="flex gap-1 overflow-x-auto">
            {roles.map((role) => (
              <button
                key={role.id}
                onClick={() => setSelectedRole(role.id)}
                className={cn(
                  'px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all cursor-pointer border',
                  selectedRole === role.id
                    ? 'bg-orange-500 border-orange-500 text-white'
                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-orange-500/50 hover:text-gray-200'
                )}
              >
                {role.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center">
            <div className="animate-spin text-4xl mb-3">⚙️</div>
            <p className="text-gray-500">Loading users...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-gray-500 text-5xl mb-3">👥</p>
            <p className="text-gray-400">No users found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  {['User', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user._id}
                    className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors"
                  >
                    {/* User */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white font-bold flex-shrink-0 shadow-md">
                          {user.name?.[0]?.toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-gray-200 font-semibold text-sm truncate">
                            {user.name}
                          </p>
                          <p className="text-gray-500 text-xs truncate">{user.email}</p>
                          {user.phone && (
                            <p className="text-gray-600 text-xs">{user.phone}</p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Role - Editable */}
                    <td className="px-5 py-4">
                      <select
                        value={user.role}
                        onChange={(e) => updateUser(user._id, { role: e.target.value }, 'Role updated')}
                        className="bg-gray-800 border border-gray-700 text-gray-300 text-xs px-2.5 py-1.5 rounded-lg focus:outline-none focus:border-orange-500 cursor-pointer"
                      >
                        <option value="user">👤 User</option>
                        <option value="volunteer">🤝 Volunteer</option>
                        <option value="ngo">🏢 NGO</option>
                        <option value="admin">🛡️ Admin</option>
                      </select>
                    </td>

                    {/* Status Badges */}
                    <td className="px-5 py-4">
                      <div className="flex flex-col gap-1">
                        <span className={cn(
                          'text-xs px-2 py-0.5 rounded-full font-semibold w-fit',
                          !user.isBanned
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-red-500/20    text-red-400'
                        )}>
                          {user.isBanned ? '🚫 Banned' : '✅ Active'}
                        </span>
                        {user.isVerified && (
                          <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-blue-500/20 text-blue-400 w-fit">
                            ✓ Verified
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Joined */}
                    <td className="px-5 py-4">
                      <p className="text-gray-400 text-xs">{timeAgo(user.createdAt)}</p>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex gap-1.5 flex-wrap">

                        {/* Verify Toggle */}
                        <button
                          onClick={() => updateUser(
                            user._id,
                            { isVerified: !user.isVerified },
                            user.isVerified ? 'Unverified' : 'Verified'
                          )}
                          disabled={!!actionLoading}
                          className={cn(
                            'px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border',
                            user.isVerified
                              ? 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'
                              : 'bg-blue-500/10 border-blue-500/30 text-blue-400 hover:bg-blue-500/20'
                          )}
                        >
                          {user.isVerified ? 'Unverify' : '✓ Verify'}
                        </button>

                        {/* Ban Toggle */}
                        <button
                          onClick={() => updateUser(
                            user._id,
                            { isBanned: !user.isBanned },
                            user.isBanned ? 'Unbanned' : 'Banned'
                          )}
                          disabled={!!actionLoading}
                          className={cn(
                            'px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border',
                            user.isBanned
                              ? 'bg-green-500/10 border-green-500/30 text-green-400 hover:bg-green-500/20'
                              : 'bg-orange-500/10 border-orange-500/30 text-orange-400 hover:bg-orange-500/20'
                          )}
                        >
                          {user.isBanned ? 'Unban' : '🚫 Ban'}
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => deleteUser(user._id, user.name)}
                          disabled={actionLoading === user._id + 'del'}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-all cursor-pointer"
                        >
                          {actionLoading === user._id + 'del' ? '⏳' : '🗑️ Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}