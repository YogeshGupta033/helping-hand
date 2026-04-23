'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { cn } from '@/lib/utils';

const postTypes = [
  { id: 'general',   emoji: '📝', label: 'General'       },
  { id: 'help',      emoji: '🆘', label: 'Need Help'     },
  { id: 'donation',  emoji: '💰', label: 'Donation'      },
  { id: 'awareness', emoji: '📢', label: 'Awareness'     },
  { id: 'success',   emoji: '🎉', label: 'Success Story' },
];

export default function CreatePost() {
  const { data: session } = useSession();
  const [isExpanded, setIsExpanded] = useState(false);
  const [postText, setPostText] = useState('');
  const [postType, setPostType] = useState('general');

  const getInitials = (name) => {
    if (!name) return 'U';
    const trimmed = name.trim();
    if (!trimmed) return 'U';
    return trimmed.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-4">

      {/* Top Row */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold flex-shrink-0 shadow-md">
          {getInitials(session?.user?.name)}
        </div>

        <button
          onClick={() => setIsExpanded(true)}
          className="flex-1 text-left px-4 py-3 bg-gray-100 rounded-full text-gray-400 text-sm hover:bg-orange-50 hover:text-orange-400 transition-colors duration-200 cursor-pointer"
        >
          Whats on your mind, {session?.user?.name?.split(' ')[0]}? 🤝
        </button>
      </div>

      {/* Expanded Form */}
      {isExpanded && (
        <div className="mt-4 space-y-4">

          {/* Post Type Pills */}
          <div className="flex gap-2 flex-wrap">
            {postTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => setPostType(type.id)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 cursor-pointer',
                  postType === type.id
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'bg-gray-100 text-gray-600 hover:bg-orange-100'
                )}
              >
                <span>{type.emoji}</span>
                <span>{type.label}</span>
              </button>
            ))}
          </div>

          {/* Textarea */}
          <textarea
            placeholder="Share your story, request, or update..."
            value={postText}
            onChange={(e) => setPostText(e.target.value)}
            rows={4}
            autoFocus
            className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 focus:bg-white transition-all duration-200 text-gray-800 placeholder-gray-400 resize-none text-sm"
          />

          {/* Actions Row */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex gap-2">
              {[
                { emoji: '📷', label: 'Photo'    },
                { emoji: '🎥', label: 'Video'    },
                { emoji: '📍', label: 'Location' },
              ].map((btn) => (
                <button
                  key={btn.label}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors duration-200 text-sm font-medium cursor-pointer"
                >
                  <span>{btn.emoji}</span>
                  <span className="hidden sm:block">{btn.label}</span>
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => { setIsExpanded(false); setPostText(''); }}
                className="px-4 py-2 rounded-xl text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors duration-200 font-medium text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (postText.trim()) {
                    // TODO: Implement post creation
                    console.log('Creating post:', { postType, postText });
                    setIsExpanded(false);
                    setPostText('');
                  }
                }}
                disabled={!postText.trim()}
                className="px-6 py-2 rounded-xl bg-orange-500 text-white hover:bg-orange-600 transition-colors duration-200 font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-md"
              >
                Post 🚀
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions (collapsed) */}
      {!isExpanded && (
        <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
          {[
            { emoji: '📷', label: 'Photo/Video' },
            { emoji: '🆘', label: 'Need Help'   },
            { emoji: '💰', label: 'Donate'      },
          ].map((btn) => (
            <button
              key={btn.label}
              onClick={() => setIsExpanded(true)}
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-gray-500 hover:bg-orange-50 hover:text-orange-500 transition-colors duration-200 text-sm font-medium cursor-pointer"
            >
              <span>{btn.emoji}</span>
              <span className="hidden sm:block">{btn.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}