'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import CreatePost from '@/components/dashboard/CreatePost';
import PostCard from '@/components/dashboard/PostCard';
import { cn } from '@/lib/utils';

const filterTabs = [
  { id: 'all',       label: 'All Posts',  emoji: '📰' },
  { id: 'help',      label: 'Help',       emoji: '🆘' },
  { id: 'donation',  label: 'Donations',  emoji: '💰' },
  { id: 'awareness', label: 'Awareness',  emoji: '📢' },
  { id: 'success',   label: 'Success',    emoji: '🎊' },
];

const storyData = [
  { emoji: '🍱', label: 'Food Drive',    color: 'from-yellow-400 to-orange-500'  },
  { emoji: '🏥', label: 'Medical Camp',  color: 'from-blue-400 to-blue-600'      },
  { emoji: '📚', label: 'Education',     color: 'from-purple-400 to-purple-600'  },
  { emoji: '👕', label: 'Clothes Drive', color: 'from-green-400 to-green-600'    },
  { emoji: '🏠', label: 'Shelter Help',  color: 'from-red-400 to-red-600'        },
];

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [posts, setPosts]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [activeTab, setActiveTab]   = useState('all');
  const [page, setPage]             = useState(1);
  const [hasMore, setHasMore]       = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }
    if (status === 'authenticated') {
      fetchPosts(1, activeTab, true);
    }
  }, [status]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchPosts(1, activeTab, true);
    }
  }, [activeTab]);

  const fetchPosts = async (pageNum, type, reset = false) => {
    if (reset) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const params = new URLSearchParams();
      params.set('page',  String(pageNum));
      params.set('limit', '5');
      if (type !== 'all') params.set('type', type);

      const response = await axios.get(`/api/posts?${params}`);
      if (response.data.success) {
        if (reset) {
          setPosts(response.data.posts);
        } else {
          setPosts(prev => [...prev, ...response.data.posts]);
        }
        setHasMore(response.data.pagination.hasMore);
        setPage(pageNum);
      }
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handlePostCreated = (newPost) => {
    setPosts(prev => [newPost, ...prev]);
  };

  const handlePostDeleted = (postId) => {
    setPosts(prev => prev.filter(p => p._id !== postId));
  };

  const handleLoadMore = () => {
    fetchPosts(page + 1, activeTab, false);
  };

  if (status === 'loading') {
    return <DashboardSkeleton />;
  }

  return (
    <div>
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-5 mb-4 text-white shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">
              Welcome back, {session?.user?.name?.split(' ')[0]}! 👋
            </h2>
            <p className="text-orange-100 text-sm mt-1">
              Let's make a difference today! 🤝
            </p>
          </div>
          <span className="text-5xl">🌟</span>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          {[
            { number: '0',  label: 'Posts',   emoji: '📝' },
            { number: '0',  label: 'Helped',  emoji: '🤝' },
            { number: '₹0', label: 'Donated', emoji: '💰' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white/20 rounded-xl p-3 text-center">
              <p className="text-xl font-bold">{stat.number}</p>
              <p className="text-orange-100 text-xs">{stat.emoji} {stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Create Post */}
      <CreatePost onPostCreated={handlePostCreated} />

      {/* Stories Row */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-4">
        <div className="flex gap-3 overflow-x-auto pb-1">
          <div
            onClick={() => {}}
            className="flex-shrink-0 w-24 h-32 rounded-xl bg-orange-50 border-2 border-dashed border-orange-300 flex flex-col items-center justify-center cursor-pointer hover:bg-orange-100 transition-colors"
          >
            <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white text-xl mb-1">
              +
            </div>
            <p className="text-xs text-orange-500 font-medium text-center px-1">
              Your Story
            </p>
          </div>

          {storyData.map((story) => (
            <div
              key={story.label}
              className={cn(
                'flex-shrink-0 w-24 h-32 rounded-xl bg-gradient-to-b flex flex-col items-end justify-between p-2 cursor-pointer hover:scale-105 transition-transform shadow-md',
                story.color
              )}
            >
              <span className="text-3xl">{story.emoji}</span>
              <p className="text-white text-xs font-semibold text-center w-full">
                {story.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-2 mb-4">
        <div className="flex gap-1 overflow-x-auto">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 cursor-pointer',
                activeTab === tab.id
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-gray-500 hover:bg-orange-50 hover:text-orange-500'
              )}
            >
              <span>{tab.emoji}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Posts Feed */}
      {loading ? (
        <PostsSkeleton />
      ) : posts.length === 0 ? (
        <EmptyFeed activeTab={activeTab} />
      ) : (
        <div>
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onDelete={handlePostDeleted}
            />
          ))}

          {/* Load More */}
          {hasMore && (
            <button
              onClick={handleLoadMore}
              disabled={loadingMore}
              className="w-full py-3 bg-white rounded-2xl shadow-sm border border-gray-100 text-orange-500 font-semibold hover:bg-orange-50 transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loadingMore ? (
                <>
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <span>Loading...</span>
                </>
              ) : (
                <span>Load More Posts ↓</span>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ── Helper Components ──────────────────────────

function EmptyFeed({ activeTab }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center">
      <div className="text-5xl mb-4">
        {activeTab === 'all' ? '📰' : '🔍'}
      </div>
      <h3 className="text-lg font-bold text-gray-800 mb-2">
        {activeTab === 'all' ? 'No posts yet!' : `No ${activeTab} posts`}
      </h3>
      <p className="text-gray-500 text-sm">
        {activeTab === 'all'
          ? 'Be the first to share something!'
          : 'Try a different filter'}
      </p>
    </div>
  );
}

function PostsSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map(i => (
        <div key={i} className="bg-white rounded-2xl p-4 animate-pulse">
          <div className="flex gap-3 mb-3">
            <div className="w-11 h-11 rounded-full bg-gray-200" />
            <div className="flex-1 space-y-2">
              <div className="h-3 bg-gray-200 rounded w-1/3" />
              <div className="h-3 bg-gray-200 rounded w-1/4" />
            </div>
          </div>
          <div className="space-y-2 mb-3">
            <div className="h-3 bg-gray-200 rounded" />
            <div className="h-3 bg-gray-200 rounded w-5/6" />
            <div className="h-3 bg-gray-200 rounded w-4/6" />
          </div>
          <div className="flex gap-2">
            {[1, 2, 3, 4].map(j => (
              <div key={j} className="flex-1 h-8 bg-gray-200 rounded-xl" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="bg-orange-200 rounded-2xl h-32" />
      <div className="bg-white rounded-2xl h-20" />
      <div className="bg-white rounded-2xl h-16" />
      <PostsSkeleton />
    </div>
  );
}