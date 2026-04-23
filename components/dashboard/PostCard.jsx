'use client';

import { useState } from 'react';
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

export default function PostCard({ post }) {
  const [liked, setLiked]           = useState(post.isLiked ?? false);
  const [saved, setSaved]           = useState(post.isSaved ?? false);
  const [likeCount, setLikeCount]   = useState(post.likes ?? 0);
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState('');

  const handleLike = () => {
    setLiked(!liked);
    setLikeCount(prev => liked ? prev - 1 : prev + 1);
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (comment.trim()) {
      // TODO: Implement comment posting
      console.log('Posting comment:', comment);
      setComment('');
    }
  };

  const type = typeConfig[post.type] || typeConfig.general;
  const role = roleConfig[post.author.role] || roleConfig.user;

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
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-sm shadow-md flex-shrink-0">
              {post.author.initials}
            </div>

            {/* Info */}
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-semibold text-gray-800 text-sm">
                  {post.author.name}
                </p>
                {post.author.role === 'ngo' && (
                  <span className="text-blue-500 text-xs">✓</span>
                )}
                <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', role.bg, role.text)}>
                  {role.label}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                <span>🕒 {post.time}</span>
                {post.location && (
                  <>
                    <span>•</span>
                    <span>📍 {post.location}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer" aria-label="More options">
            ⋯
          </button>
        </div>

        {/* Content */}
        <p className="text-gray-700 text-sm leading-relaxed mb-3">
          {post.content}
        </p>

        {/* Tags */}
        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full cursor-pointer hover:bg-orange-100 transition-colors"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Image */}
        {post.image && (
          <div className="rounded-xl overflow-hidden mb-3">
            <img src={post.image} alt="post" className="w-full object-cover max-h-80" />
          </div>
        )}

        {/* Stats */}
        <div className="flex items-center justify-between py-2 border-t border-b border-gray-100 text-xs text-gray-400 mb-2">
          <span>❤️ {likeCount} likes</span>
          <div className="flex gap-3">
            <button
              onClick={() => setShowComments(!showComments)}
              className="hover:text-orange-500 cursor-pointer transition-colors"
            >
              💬 {post.comments} comments
            </button>
            <span>↗️ {post.shares} shares</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-1">
          {[
            { id: 'like',    emoji: liked ? '❤️' : '🤍', label: 'Like',                       onClick: handleLike,                          active: liked },
            { id: 'comment', emoji: '💬',                  label: 'Comment',                    onClick: () => setShowComments(!showComments), active: false },
            { id: 'share',   emoji: '↗️',                  label: 'Share',                      onClick: () => {},                            active: false },
            { id: 'save',    emoji: saved ? '🔖' : '📋',   label: saved ? 'Saved' : 'Save',    onClick: () => setSaved(!saved),              active: saved },
          ].map((action) => (
            <button
              key={action.label}
              onClick={action.onClick}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer',
                action.active
                  ? 'text-orange-500 bg-orange-50'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-orange-500'
              )}
            >
              <span>{action.emoji}</span>
              <span className="hidden sm:block">{action.label}</span>
            </button>
          ))}
        </div>

        {/* Comments */}
        {showComments && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <form onSubmit={handleCommentSubmit} className="flex gap-2">
              <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                Y
              </div>
              <input
                type="text"
                placeholder="Write a comment..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="flex-1 px-3 py-2 bg-gray-100 rounded-full text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-200 focus:bg-white transition-all"
              />
            </form>
          </div>
        )}
      </div>
    </div>
  );
}