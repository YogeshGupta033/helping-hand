'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

export default function AdminPostsPage() {
  const [posts, setPosts]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState('');

  useEffect(() => { fetchPosts(); }, []);

  const fetchPosts = async () => {
    try {
      const res = await axios.get('/api/posts?limit=50');
      if (res.data.success) setPosts(res.data.posts);
    } catch {
      toast.error('Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this post?')) return;
    setDeleting(id);
    try {
      await axios.delete(`/api/posts/${id}`);
      setPosts(prev => prev.filter(p => p._id !== id));
      toast.success('Post deleted!');
    } catch {
      toast.error('Failed to delete');
    } finally {
      setDeleting('');
    }
  };

  const typeConfig = {
    general:   { color: 'bg-gray-500/20   text-gray-400',   emoji: '📝' },
    help:      { color: 'bg-red-500/20    text-red-400',    emoji: '🆘' },
    donation:  { color: 'bg-green-500/20  text-green-400',  emoji: '💰' },
    awareness: { color: 'bg-blue-500/20   text-blue-400',   emoji: '📢' },
    success:   { color: 'bg-yellow-500/20 text-yellow-400', emoji: '🎉' },
  };

  const timeAgo = (d) => {
    const h = Math.floor((new Date() - new Date(d)) / 3600000);
    if (h < 1) return 'Just now';
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">📝 Post Moderation</h1>
          <p className="text-gray-400 text-sm mt-1">{posts.length} total posts</p>
        </div>
        <button
          onClick={fetchPosts}
          className="bg-gray-800 border border-gray-700 text-gray-300 px-4 py-2 rounded-xl text-sm hover:bg-gray-700 transition-colors cursor-pointer"
        >
          🔄 Refresh
        </button>
      </div>

      <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center">
            <div className="animate-spin text-4xl mb-3">⚙️</div>
            <p className="text-gray-500">Loading posts...</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-800">
            {posts.map((post) => {
              const type = typeConfig[post.type] || typeConfig.general;
              return (
                <div key={post._id} className="p-4 hover:bg-gray-800/30 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                        {post.author?.name?.[0]?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <p className="text-gray-300 font-semibold text-sm">
                            {post.author?.name}
                          </p>
                          <span className={cn('text-xs px-2 py-0.5 rounded-full font-semibold', type.color)}>
                            {type.emoji} {post.type}
                          </span>
                          <span className="text-gray-600 text-xs">{timeAgo(post.createdAt)}</span>
                        </div>
                        <p className="text-gray-400 text-sm line-clamp-2">{post.content}</p>
                        <div className="flex gap-3 mt-1.5 text-xs text-gray-600">
                          <span>❤️ {post.likes?.length || 0}</span>
                          <span>💬 {post.comments?.length || 0}</span>
                          <span>↗️ {post.shares || 0}</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(post._id)}
                      disabled={deleting === post._id}
                      className="flex-shrink-0 px-3 py-1.5 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl text-xs font-semibold hover:bg-red-500/20 transition-colors cursor-pointer"
                    >
                      {deleting === post._id ? '⏳' : '🗑️ Delete'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}