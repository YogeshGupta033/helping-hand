'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

const typeConfig = {
  general:   { emoji: '📝', label: 'General',       bg: 'bg-gray-100',   text: 'text-gray-600'   },
  help:      { emoji: '🆘', label: 'Need Help',     bg: 'bg-red-100',    text: 'text-red-600'    },
  donation:  { emoji: '💰', label: 'Donation',      bg: 'bg-green-100',  text: 'text-green-600'  },
  awareness: { emoji: '📢', label: 'Awareness',     bg: 'bg-blue-100',   text: 'text-blue-600'   },
  success:   { emoji: '🎉', label: 'Success Story', bg: 'bg-yellow-100', text: 'text-yellow-600' },
};

const roleConfig = {
  user:      { label: 'Public',    bg: 'bg-blue-100',   text: 'text-blue-600'   },
  volunteer: { label: 'Volunteer', bg: 'bg-green-100',  text: 'text-green-600'  },
  ngo:       { label: 'NGO',       bg: 'bg-orange-100', text: 'text-orange-600' },
  admin:     { label: 'Admin',     bg: 'bg-red-100',    text: 'text-red-600'    },
};

export default function PostCard({ post, onDelete }) {
  const { data: session } = useSession();

  const userId = session?.user?.id || '';

  const [liked, setLiked]               = useState(
    Array.isArray(post.likes) && post.likes.some(
      id => id?.toString() === userId
    )
  );
  const [likeCount, setLikeCount]       = useState(post.likes?.length || 0);
  const [saved, setSaved]               = useState(
    Array.isArray(post.saves) && post.saves.some(
      id => id?.toString() === userId
    )
  );
  const [shares, setShares]             = useState(post.shares || 0);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments]         = useState(post.comments || []);
  const [commentText, setCommentText]   = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [showOptions, setShowOptions]   = useState(false);
  const [actionLoading, setActionLoading] = useState('');

  const type    = typeConfig[post.type]        || typeConfig.general;
  const role    = roleConfig[post.author?.role] || roleConfig.user;
  const isOwner = userId && post.author?._id?.toString() === userId;

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60)    return 'Just now';
    if (seconds < 3600)  return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const requireLogin = () => {
    if (!session) {
      toast.error('Please login first!');
      return false;
    }
    return true;
  };

  // ─── Like ──────────────────────────────────
  const handleLike = async () => {
    if (!requireLogin()) return;
    setActionLoading('like');
    try {
      const res = await axios.post(`/api/posts/${post._id}`, {
        action: 'like',
      });
      if (res.data.success) {
        setLiked(res.data.liked);
        setLikeCount(res.data.likeCount);
      }
    } catch (err) {
      toast.error('Failed to like');
    } finally {
      setActionLoading('');
    }
  };

  // ─── Comment ───────────────────────────────
  const handleComment = async () => {
    if (!requireLogin()) return;
    if (!commentText.trim()) return;
    setCommentLoading(true);
    try {
      const res = await axios.post(`/api/posts/${post._id}`, {
        action: 'comment',
        text:   commentText.trim(),
      });
      if (res.data.success) {
        setComments(res.data.comments);
        setCommentText('');
        toast.success('Comment added! 💬');
      }
    } catch (err) {
      toast.error('Failed to comment');
    } finally {
      setCommentLoading(false);
    }
  };

  // ─── Save ──────────────────────────────────
  const handleSave = async () => {
    if (!requireLogin()) return;
    setActionLoading('save');
    try {
      const res = await axios.post(`/api/posts/${post._id}`, {
        action: 'save',
      });
      if (res.data.success) {
        setSaved(res.data.saved);
        toast.success(res.data.saved ? '🔖 Post saved!' : 'Post unsaved!');
      }
    } catch (err) {
      toast.error('Failed to save');
    } finally {
      setActionLoading('');
    }
  };

  // ─── Share ─────────────────────────────────
  const handleShare = async () => {
    try {
      const url = `${window.location.origin}/posts/${post._id}`;
      await navigator.clipboard.writeText(url);
      setShares(prev => prev + 1);
      toast.success('Link copied! Share it! 📤');
      // Update share count in background
      axios.post(`/api/posts/${post._id}`, { action: 'share' }).catch(() => {});
    } catch (err) {
      toast.error('Failed to copy link');
    }
  };

  // ─── Delete ────────────────────────────────
  const handleDelete = async () => {
    setShowOptions(false);
    if (!confirm('Are you sure you want to delete this post?')) return;
    try {
      await axios.delete(`/api/posts/${post._id}`);
      toast.success('Post deleted! 🗑️');
      if (onDelete) onDelete(post._id);
    } catch (err) {
      toast.error('Failed to delete post');
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-4 hover:shadow-md transition-shadow duration-200">

      {/* Type Banner */}
      <div className={cn('px-4 py-1.5 flex items-center gap-2', type.bg)}>
        <span>{type.emoji}</span>
        <span className={cn('text-xs font-semibold', type.text)}>
          {type.label}
        </span>
      </div>

      <div className="p-4">

        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">

            {/* Avatar */}
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-sm shadow-md flex-shrink-0 overflow-hidden">
              {post.author?.avatar ? (
                <img
                  src={post.author.avatar}
                  alt={post.author.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                getInitials(post.author?.name)
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-semibold text-gray-800 text-sm">
                  {post.author?.ngoDetails?.ngoName || post.author?.name || 'User'}
                </p>
                {post.author?.role === 'ngo' && (
                  <span className="text-blue-500 text-xs font-bold">✓</span>
                )}
                <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', role.bg, role.text)}>
                  {role.label}
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                🕒 {timeAgo(post.createdAt)}
                {post.location?.city && ` • 📍 ${post.location.city}`}
              </p>
            </div>
          </div>

          {/* Options */}
          <div className="relative">
            <button
              onClick={() => setShowOptions(!showOptions)}
              className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer text-xl"
            >
              ⋯
            </button>

            {showOptions && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowOptions(false)}
                />
                <div className="absolute right-0 top-9 w-44 bg-white rounded-2xl shadow-xl border border-gray-100 z-20 overflow-hidden py-1">
                  <OptionItem emoji="📤" label="Share" onClick={() => { handleShare(); setShowOptions(false); }} />
                  <OptionItem emoji={saved ? '🔖' : '📋'} label={saved ? 'Unsave' : 'Save'} onClick={() => { handleSave(); setShowOptions(false); }} />
                  {isOwner && (
                    <>
                      <div className="h-px bg-gray-100 my-1" />
                      <OptionItem emoji="🗑️" label="Delete Post" onClick={handleDelete} danger />
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Content */}
        <p className="text-gray-700 text-sm leading-relaxed mb-3 whitespace-pre-wrap">
          {post.content}
        </p>

        {/* Tags */}
        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full cursor-pointer hover:bg-orange-100 transition-colors font-medium"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Images */}
        {post.images?.length > 0 && (
          <div className="rounded-xl overflow-hidden mb-3 bg-gray-100">
            <img
              src={post.images[0]}
              alt="post media"
              className="w-full object-cover max-h-96"
            />
          </div>
        )}

        {/* Stats Row */}
        <div className="flex items-center justify-between py-2 border-t border-b border-gray-100 text-xs text-gray-400 mb-2">
          <span>❤️ {likeCount} {likeCount === 1 ? 'like' : 'likes'}</span>
          <div className="flex gap-3">
            <button
              onClick={() => setShowComments(!showComments)}
              className="hover:text-orange-500 cursor-pointer transition-colors"
            >
              💬 {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
            </button>
            <span>↗️ {shares} shares</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-4 gap-1">
          <ActionBtn
            emoji={liked ? '❤️' : '🤍'}
            label="Like"
            onClick={handleLike}
            active={liked}
            loading={actionLoading === 'like'}
          />
          <ActionBtn
            emoji="💬"
            label="Comment"
            onClick={() => setShowComments(!showComments)}
            active={showComments}
          />
          <ActionBtn
            emoji="↗️"
            label="Share"
            onClick={handleShare}
          />
          <ActionBtn
            emoji={saved ? '🔖' : '📋'}
            label={saved ? 'Saved' : 'Save'}
            onClick={handleSave}
            active={saved}
            loading={actionLoading === 'save'}
          />
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="mt-3 pt-3 border-t border-gray-100 space-y-3">

            {/* Comments List */}
            {comments.length > 0 && (
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {comments.map((comment, i) => (
                  <div key={i} className="flex gap-2 items-start">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 overflow-hidden">
                      {comment.user?.avatar ? (
                        <img src={comment.user.avatar} alt="" className="w-full h-full object-cover" />
                      ) : (
                        getInitials(comment.user?.name)
                      )}
                    </div>
                    <div className="flex-1 bg-gray-50 rounded-xl px-3 py-2">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-gray-800">
                          {comment.user?.name || 'User'}
                        </p>
                        <p className="text-xs text-gray-400">
                          {timeAgo(comment.createdAt)}
                        </p>
                      </div>
                      <p className="text-sm text-gray-600 mt-0.5">
                        {comment.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add Comment Input */}
            {session ? (
              <div className="flex gap-2 items-center">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 overflow-hidden">
                  {session.user?.avatar ? (
                    <img src={session.user.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    getInitials(session.user?.name)
                  )}
                </div>
                <div className="flex-1 flex gap-2">
                  <input
                    type="text"
                    placeholder="Write a comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleComment();
                      }
                    }}
                    className="flex-1 px-4 py-2 bg-gray-100 rounded-full text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:bg-white transition-all"
                  />
                  <button
                    onClick={handleComment}
                    disabled={!commentText.trim() || commentLoading}
                    className="w-9 h-9 bg-orange-500 text-white rounded-full flex items-center justify-center hover:bg-orange-600 transition-colors cursor-pointer disabled:opacity-50 flex-shrink-0"
                  >
                    {commentLoading ? (
                      <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    ) : (
                      <span className="text-sm">→</span>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-center text-sm text-gray-500 py-2">
                <a href="/login" className="text-orange-500 font-semibold">Login</a> to comment
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Helper Components ──────────────────────────

function ActionBtn({ emoji, label, onClick, active, loading }) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className={cn(
        'flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer disabled:opacity-70',
        active
          ? 'text-orange-500 bg-orange-50'
          : 'text-gray-500 hover:bg-gray-100 hover:text-orange-500'
      )}
    >
      {loading ? (
        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : (
        <span>{emoji}</span>
      )}
      <span className="hidden sm:block">{label}</span>
    </button>
  );
}

function OptionItem({ emoji, label, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors cursor-pointer text-left',
        danger
          ? 'text-red-500 hover:bg-red-50'
          : 'text-gray-700 hover:bg-gray-50'
      )}
    >
      <span>{emoji}</span>
      <span className="font-medium">{label}</span>
    </button>
  );
}