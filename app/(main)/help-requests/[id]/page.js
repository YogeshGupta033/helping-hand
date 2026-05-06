'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const urgencyConfig = {
  low:      { emoji: '🟢', label: 'Low',      color: 'bg-green-100  text-green-700  border-green-200',  description: 'Low priority — no immediate action' },
  medium:   { emoji: '🟡', label: 'Medium',   color: 'bg-yellow-100 text-yellow-700 border-yellow-200', description: 'Moderate attention needed' },
  high:     { emoji: '🟠', label: 'High',     color: 'bg-orange-100 text-orange-700 border-orange-200', description: 'Immediate attention required' },
  critical: { emoji: '🔴', label: 'Critical', color: 'bg-red-100    text-red-700    border-red-200',    description: 'Immediate attention required' },
};

const statusConfig = {
  pending:     { label: 'Pending',     color: 'bg-yellow-100 text-yellow-700', emoji: '⏳' },
  accepted:    { label: 'Accepted',    color: 'bg-blue-100   text-blue-700',   emoji: '✅' },
  in_progress: { label: 'In Progress', color: 'bg-purple-100 text-purple-700', emoji: '🔄' },
  completed:   { label: 'Completed',   color: 'bg-green-100  text-green-700',  emoji: '🎉' },
  cancelled:   { label: 'Cancelled',   color: 'bg-gray-100   text-gray-700',   emoji: '❌' },
};

export default function HelpRequestDetailPage() {
  const { data: session } = useSession();
  const params  = useParams();
  const router  = useRouter();

  const [request, setRequest]     = useState(null);
  const [loading, setLoading]     = useState(true);
  const [updating, setUpdating]   = useState(false);

  useEffect(() => {
    fetchRequest();
  }, [params.id]);

  const fetchRequest = async () => {
    try {
      const response = await axios.get(`/api/help-requests/${params.id}`);
      if (response.data.success) {
        setRequest(response.data.helpRequest);
      } else {
        toast.error(response.data.message || 'Failed to load request');
        router.push('/help-requests');
      }
    } catch (error) {
      toast.error('Request not found!');
      router.push('/help-requests');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (newStatus) => {
    if (!session) {
      toast.error('Please login first!');
      return;
    }

    setUpdating(true);
    try {
      const response = await axios.patch(
        `/api/help-requests/${params.id}`,
        { status: newStatus }
      );

      if (response.data.success) {
        setRequest(response.data.helpRequest);
        toast.success(`Status updated to ${newStatus}! ✅`);
      }
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60)    return 'Just now';
    if (seconds < 3600)  return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    return `${Math.floor(seconds / 86400)} days ago`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-5xl mb-4">⏳</div>
          <p className="text-gray-500">Loading request...</p>
        </div>
      </div>
    );
  }

  if (!request) return null;

  const urgency = urgencyConfig[request.urgency] || urgencyConfig.medium;
  const status  = statusConfig[request.status]   || statusConfig.pending;

  const isOwner    = session?.user?.id === request.createdBy?._id?.toString();
  const isAssigned = session?.user?.id === request.assignedTo?._id?.toString();
  const isVolunteerOrNGO = ['volunteer', 'ngo'].includes(session?.user?.role);

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/help-requests" className="p-2 rounded-xl hover:bg-gray-100 transition-colors text-gray-500">
            ← Back
          </Link>
          <div className="flex-1">
            <h1 className="font-bold text-gray-800 text-sm line-clamp-1">{request.title}</h1>
            <p className="text-xs text-gray-400">Help Request Details</p>
          </div>
          <span className={cn('text-xs px-3 py-1 rounded-full font-semibold', status.color)}>
            {status.emoji} {status.label}
          </span>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

          {/* Urgency Banner */}
          <div className={cn('px-6 py-3 flex items-center gap-3 border-b', urgency.color)}>
            <span className="text-2xl">{urgency.emoji}</span>
            <div>
              <p className="font-bold text-sm">{urgency.label} Priority</p>
              <p className="text-xs opacity-75">{urgency.description}</p>
            </div>
          </div>

          <div className="p-6">

            {/* Author */}
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-lg shadow-md">
                {request.isAnonymous
                  ? '?'
                  : request.createdBy?.name?.[0]?.toUpperCase() || 'U'
                }
              </div>
              <div>
                <p className="font-bold text-gray-800">
                  {request.isAnonymous ? 'Anonymous' : request.createdBy?.name || 'User'}
                </p>
                <p className="text-xs text-gray-400">
                  Posted {timeAgo(request.createdAt)} •
                  👁️ {request.views} views
                </p>
              </div>
            </div>

            {/* Title */}
            <h2 className="text-xl font-bold text-gray-800 mb-3">
              {request.title}
            </h2>

            {/* Description */}
            <p className="text-gray-600 leading-relaxed mb-5 whitespace-pre-wrap">
              {request.description}
            </p>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              {[
                { emoji: '📂', label: 'Category', value: request.category },
                { emoji: '👥', label: 'People',   value: `${request.peopleCount} ${request.peopleCount === 1 ? 'person' : 'people'}` },
                { emoji: '📍', label: 'City',     value: request.location?.city || 'Unknown' },
                { emoji: '🗺️', label: 'State',    value: request.location?.state || 'Unknown' },
              ].map((info) => (
                <div key={info.label} className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="text-xs text-gray-400 mb-1">{info.emoji} {info.label}</p>
                  <p className="font-semibold text-gray-800 capitalize text-sm">{info.value}</p>
                </div>
              ))}
            </div>

            {/* Contact (only show to logged in users) */}
            {session && request.contactPhone && !request.isAnonymous && (
              <div className="p-4 bg-green-50 rounded-xl border border-green-200 mb-5">
                <p className="text-xs text-green-600 mb-1 font-medium">📱 Contact Number</p>
                <p className="font-bold text-green-800 text-lg">{request.contactPhone}</p>
                <p className="text-xs text-green-600 mt-1">Call directly to help</p>
              </div>
            )}

            {/* Assigned Volunteer */}
            {request.assignedTo && (
              <div className="p-4 bg-blue-50 rounded-xl border border-blue-200 mb-5">
                <p className="text-xs text-blue-600 mb-2 font-semibold">✅ Volunteer Assigned</p>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center text-white text-sm font-bold">
                    {request.assignedTo?.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-blue-800 text-sm">{request.assignedTo?.name}</p>
                    <p className="text-xs text-blue-600">Is handling this request</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        {session && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h3 className="font-bold text-gray-800 mb-4">Actions</h3>

            <div className="space-y-3">

              {/* Volunteer can Accept pending request */}
              {isVolunteerOrNGO && request.status === 'pending' && !isOwner && (
                <button
                  onClick={() => updateStatus('accepted')}
                  disabled={updating}
                  className="w-full py-3 bg-green-500 text-white rounded-xl font-bold hover:bg-green-600 transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {updating ? '⏳ Updating...' : '✅ Accept & Help'}
                </button>
              )}

              {/* Assigned volunteer can mark in progress */}
              {isAssigned && request.status === 'accepted' && (
                <button
                  onClick={() => updateStatus('in_progress')}
                  disabled={updating}
                  className="w-full py-3 bg-purple-500 text-white rounded-xl font-bold hover:bg-purple-600 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {updating ? '⏳ Updating...' : '🔄 Mark In Progress'}
                </button>
              )}

              {/* Mark as completed */}
              {(isAssigned || isOwner) && request.status === 'in_progress' && (
                <button
                  onClick={() => updateStatus('completed')}
                  disabled={updating}
                  className="w-full py-3 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {updating ? '⏳ Updating...' : '🎉 Mark as Completed'}
                </button>
              )}

              {/* Owner can cancel */}
              {isOwner && ['pending', 'accepted'].includes(request.status) && (
                <button
                  onClick={() => updateStatus('cancelled')}
                  disabled={updating}
                  className="w-full py-3 bg-gray-100 text-gray-600 rounded-xl font-semibold hover:bg-red-50 hover:text-red-500 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {updating ? '⏳ Updating...' : '❌ Cancel Request'}
                </button>
              )}

              {/* Share */}
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  toast.success('Link copied! Share to help! 📋');
                }}
                className="w-full py-3 bg-orange-50 text-orange-600 rounded-xl font-semibold hover:bg-orange-100 transition-colors cursor-pointer"
              >
                📤 Share This Request
              </button>

            </div>
          </div>
        )}

        {/* Login Prompt */}
        {!session && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <Link
              href="/login"
              className="block w-full py-3 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600 transition-colors text-center"
            >
              Login to Help 🤝
            </Link>
          </div>
        )}

        {/* Status Timeline */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-bold text-gray-800 mb-4">📊 Request Timeline</h3>
          <div className="space-y-3">
            {[
              { status: 'pending',     label: 'Request Posted',      done: true                                        },
              { status: 'accepted',    label: 'Volunteer Accepted',   done: ['accepted', 'in_progress', 'completed'].includes(request.status) },
              { status: 'in_progress', label: 'Help In Progress',     done: ['in_progress', 'completed'].includes(request.status)            },
              { status: 'completed',   label: 'Request Completed! 🎉', done: request.status === 'completed'              },
            ].map((step, index) => (
              <div key={step.status} className="flex items-center gap-3">
                <div className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0',
                  step.done
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200 text-gray-400'
                )}>
                  {step.done ? '✓' : index + 1}
                </div>
                <p className={cn(
                  'text-sm font-medium',
                  step.done ? 'text-gray-800' : 'text-gray-400'
                )}>
                  {step.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}