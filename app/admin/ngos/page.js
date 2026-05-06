'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

export default function AdminNGOsPage() {
  const [ngos, setNgos]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState('');

  useEffect(() => { fetchNGOs(); }, []);

  const fetchNGOs = async () => {
    try {
      const res = await axios.get('/api/admin/users?role=ngo&limit=50');
      if (res.data.success) setNgos(res.data.users);
    } catch {
      toast.error('Failed to load NGOs');
    } finally {
      setLoading(false);
    }
  };

  const updateNGO = async (id, updates, label) => {
    setUpdating(id + label);
    try {
      const res = await axios.patch(`/api/admin/users/${id}`, updates);
      if (res.data.success) {
        setNgos(prev => prev.map(n => n._id === id ? res.data.user : n));
        toast.success(`✅ ${label}`);
      }
    } catch {
      toast.error('Failed to update');
    } finally {
      setUpdating('');
    }
  };

  const pendingNGOs  = ngos.filter(n => !n.isVerified);
  const approvedNGOs = ngos.filter(n => n.isVerified);

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">🏢 NGO Management</h1>
        <p className="text-gray-400 text-sm mt-1">
          {pendingNGOs.length} pending approval • {approvedNGOs.length} verified
        </p>
      </div>

      {/* Pending Approvals */}
      {pendingNGOs.length > 0 && (
        <div className="bg-gray-900 rounded-2xl border border-orange-500/30 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-800 bg-orange-500/5">
            <h3 className="text-orange-400 font-bold flex items-center gap-2">
              <span>⏳</span>
              <span>Pending Approval ({pendingNGOs.length})</span>
            </h3>
          </div>
          <div className="divide-y divide-gray-800">
            {pendingNGOs.map((ngo) => (
              <NGORow
                key={ngo._id}
                ngo={ngo}
                onApprove={() => updateNGO(ngo._id, { isVerified: true, isActive: true }, 'NGO Approved!')}
                onReject={() => updateNGO(ngo._id, { isBanned: true }, 'NGO Rejected')}
                loading={updating}
              />
            ))}
          </div>
        </div>
      )}

      {/* Approved NGOs */}
      <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-800">
          <h3 className="text-white font-bold flex items-center gap-2">
            <span>✅</span>
            <span>Verified NGOs ({approvedNGOs.length})</span>
          </h3>
        </div>
        {loading ? (
          <div className="p-10 text-center">
            <div className="animate-spin text-4xl mb-3">⚙️</div>
            <p className="text-gray-500">Loading...</p>
          </div>
        ) : approvedNGOs.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-5xl mb-3">🏢</p>
            <p className="text-gray-400">No verified NGOs yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-800">
            {approvedNGOs.map((ngo) => (
              <NGORow
                key={ngo._id}
                ngo={ngo}
                approved
                onRevoke={() => updateNGO(ngo._id, { isVerified: false }, 'Verification Revoked')}
                loading={updating}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function NGORow({ ngo, approved, onApprove, onReject, onRevoke, loading }) {
  return (
    <div className="p-4 hover:bg-gray-800/30 transition-colors">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
            🏢
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-gray-200 font-bold truncate">
                {ngo.ngoDetails?.ngoName || ngo.name}
              </p>
              {ngo.isVerified && (
                <span className="text-blue-400 text-sm">✓</span>
              )}
            </div>
            <p className="text-gray-500 text-xs">{ngo.email}</p>
            <div className="flex flex-wrap gap-2 mt-1 text-xs text-gray-500">
              {ngo.ngoDetails?.category && (
                <span className="bg-gray-800 px-2 py-0.5 rounded-full capitalize">
                  {ngo.ngoDetails.category}
                </span>
              )}
              {ngo.location?.city && (
                <span>📍 {ngo.location.city}, {ngo.location.state}</span>
              )}
              {ngo.ngoDetails?.registrationNumber && (
                <span>📄 {ngo.ngoDetails.registrationNumber}</span>
              )}
            </div>
            {ngo.ngoDetails?.description && (
              <p className="text-gray-500 text-xs mt-1 line-clamp-1">
                {ngo.ngoDetails.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex gap-2 flex-shrink-0">
          {!approved ? (
            <>
              <button
                onClick={onApprove}
                disabled={!!loading}
                className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                ✅ Approve
              </button>
              <button
                onClick={onReject}
                disabled={!!loading}
                className="px-4 py-2 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                ❌ Reject
              </button>
            </>
          ) : (
            <button
              onClick={onRevoke}
              disabled={!!loading}
              className="px-3 py-1.5 bg-gray-800 border border-gray-700 text-gray-400 hover:border-red-500/50 hover:text-red-400 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
            >
              Revoke ✓
            </button>
          )}
        </div>
      </div>
    </div>
  );
}