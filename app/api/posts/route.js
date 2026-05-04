import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Post from '@/models/Post';
import User from '@/models/User';

// ─── GET: Fetch posts feed ────────────────────
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const type  = searchParams.get('type');
    const page  = parseInt(searchParams.get('page')  || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    const filter = { isActive: true };
    if (type && type !== 'all') filter.type = type;

    const skip  = (page - 1) * limit;

    const posts = await Post.find(filter)
      .populate('author', 'name avatar role ngoDetails')
      .populate('comments.user', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Post.countDocuments(filter);

    return NextResponse.json({
      success: true,
      posts,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        hasMore: skip + posts.length < total,
      },
    });

  } catch (error) {
    console.error('GET posts error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch posts' },
      { status: 500 }
    );
  }
}

// ─── POST: Create new post ────────────────────
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Please login first' },
        { status: 401 }
      );
    }

    await connectDB();

    const body = await request.json();
    const { content, type, tags, location } = body;

    if (!content || content.trim().length < 1) {
      return NextResponse.json(
        { success: false, message: 'Post content is required' },
        { status: 400 }
      );
    }

    if (content.length > 1000) {
      return NextResponse.json(
        { success: false, message: 'Post cannot exceed 1000 characters' },
        { status: 400 }
      );
    }

    // Extract hashtags from content
    const hashtagRegex = /#\w+/g;
    const extractedTags = content.match(hashtagRegex) || [];
    const allTags = [...new Set([...(tags || []), ...extractedTags])];

    const post = await Post.create({
      author:   session.user.id,
      content:  content.trim(),
      type:     type || 'general',
      tags:     allTags,
      location: location || {},
    });

    // Update user post stats
    await User.findByIdAndUpdate(session.user.id, {
      $inc: { 'stats.totalPosts': 1 },
    });

    await post.populate('author', 'name avatar role ngoDetails');

    console.log('✅ Post created:', post._id);

    return NextResponse.json(
      { success: true, message: 'Post created!', post },
      { status: 201 }
    );

  } catch (error) {
    console.error('POST create post error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create post' },
      { status: 500 }
    );
  }
}