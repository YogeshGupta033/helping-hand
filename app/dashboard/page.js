import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import CreatePost from '@/components/dashboard/CreatePost';
import PostCard from '@/components/dashboard/PostCard';

// ✅ Import from lib/dummyData.js (NOT from PostCard!)
import { dummyPosts } from '@/lib/dummyData';

export default async function DashboardPage() {
  // Check if user is logged in
  const session = await getServerSession(authOptions);

  // If not logged in redirect to login
  if (!session) {
    redirect('/login');
  }

  return (
    <div>
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600
                      rounded-2xl p-5 mb-4 text-white shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">
              Welcome back, {session.user.name?.split(' ')[0] || 'there'}! 👋
            </h2>
            <p className="text-orange-100 text-sm mt-1">
              Let's make a difference today! 🤝
            </p>
          </div>
          <span className="text-5xl">🌟</span>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          <StatBox number="0"  label="Posts"   emoji="📝" />
          <StatBox number="0"  label="Helped"  emoji="🤝" />
          <StatBox number="₹0" label="Donated" emoji="💰" />
        </div>
      </div>

      {/* Create Post */}
      <CreatePost />

      {/* Stories Row */}
      <div className="bg-white rounded-2xl shadow-sm 
                      border border-gray-100 p-4 mb-4">
        <div className="flex gap-3 overflow-x-auto pb-1">
          
          {/* Create Story */}
          <div className="flex-shrink-0 w-24 h-32 
                          rounded-xl bg-orange-50 
                          border-2 border-dashed border-orange-300
                          flex flex-col items-center justify-center
                          cursor-pointer hover:bg-orange-100
                          transition-colors duration-200">
            <div className="w-8 h-8 bg-orange-500 rounded-full 
                            flex items-center justify-center 
                            text-white text-xl mb-1">
              +
            </div>
            <p className="text-xs text-orange-500 
                          font-medium text-center">
              Share Story
            </p>
          </div>

          {/* Story Cards */}
          {[
            { emoji: '🍱', label: 'Food Drive',    color: 'from-yellow-400 to-orange-500'  },
            { emoji: '🏥', label: 'Medical Camp',  color: 'from-blue-400 to-blue-600'      },
            { emoji: '📚', label: 'Education',     color: 'from-purple-400 to-purple-600'  },
            { emoji: '👕', label: 'Clothes Drive', color: 'from-green-400 to-green-600'    },
            { emoji: '🏠', label: 'Shelter Help',  color: 'from-red-400 to-red-600'        },
          ].map((story) => (
            <StoryCard key={story.label} {...story} />
          ))}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-2xl shadow-sm 
                      border border-gray-100 p-2 mb-4">
        <div className="flex gap-1 overflow-x-auto">
          {[
            { label: 'All Posts', emoji: '📰', active: true  },
            { label: 'Help',      emoji: '🆘', active: false },
            { label: 'Donations', emoji: '💰', active: false },
            { label: 'Events',    emoji: '🎉', active: false },
            { label: 'Success',   emoji: '🎊', active: false },
          ].map((tab) => (
            <button
              key={tab.label}
              className={`
                flex items-center gap-1.5 
                px-4 py-2 rounded-xl text-sm 
                font-medium whitespace-nowrap
                transition-all duration-200
                cursor-pointer
                ${tab.active
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-gray-500 hover:bg-orange-50 hover:text-orange-500'
                }
              `}
            >
              <span>{tab.emoji}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Posts Feed */}
      <div>
        {dummyPosts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>

      {/* Load More */}
      <button className="w-full py-3 bg-white 
                         rounded-2xl shadow-sm 
                         border border-gray-100
                         text-orange-500 font-semibold
                         hover:bg-orange-50
                         transition-colors duration-200
                         cursor-pointer mt-2">
        Load More Posts ↓
      </button>
    </div>
  );
}

// ── Helper Components ──────────────────────────

function StatBox({ number, label, emoji }) {
  return (
    <div className="bg-white/20 rounded-xl p-3 text-center">
      <p className="text-xl font-bold">{number}</p>
      <p className="text-orange-100 text-xs">{emoji} {label}</p>
    </div>
  );
}

function StoryCard({ emoji, label, color }) {
  return (
    <div className={`
      flex-shrink-0 w-24 h-32 rounded-xl 
      bg-gradient-to-b ${color}
      flex flex-col items-end justify-between
      p-2 cursor-pointer
      hover:scale-105 
      transition-transform duration-200
      shadow-md
    `}>
      <span className="text-3xl">{emoji}</span>
      <p className="text-white text-xs font-semibold 
                    text-center w-full">
        {label}
      </p>
    </div>
  );
}