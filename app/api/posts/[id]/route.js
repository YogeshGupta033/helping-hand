import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Post from '@/models/Post';

// ─── POST: Like / Comment / Save / Share ──────
export async function POST(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Please login' },
        { status: 401 }
      );
    }

    await connectDB();

    // ✅ Await params for Next.js 16
    const { id: postId } = await params;
    const userId = session.user.id;

    console.log('📍 Post action | Post ID:', postId);

    // Parse body
    let body = {};
    try {
      body = await request.json();
    } catch (e) {
      return NextResponse.json(
        { success: false, message: 'Invalid request body' },
        { status: 400 }
      );
    }

    const { action, text } = body;
    console.log('📍 Action:', action);

    if (!action) {
      return NextResponse.json(
        { success: false, message: 'Action is required' },
        { status: 400 }
      );
    }

    // Find post
    const post = await Post.findById(postId);
    if (!post) {
      return NextResponse.json(
        { success: false, message: 'Post not found' },
        { status: 404 }
      );
    }

    // ─── LIKE / UNLIKE ──────────────────────
    if (action === 'like') {
      const alreadyLiked = post.likes.some(
        id => id.toString() === userId.toString()
      );

      if (alreadyLiked) {
        post.likes = post.likes.filter(
          id => id.toString() !== userId.toString()
        );
      } else {
        post.likes.push(userId);
      }

      await post.save();
      console.log('✅ Like toggled:', !alreadyLiked, '| Count:', post.likes.length);

      return NextResponse.json({
        success:   true,
        liked:     !alreadyLiked,
        likeCount: post.likes.length,
      });
    }

    // ─── COMMENT ────────────────────────────
    if (action === 'comment') {
      if (!text || !text.trim()) {
        return NextResponse.json(
          { success: false, message: 'Comment text is required' },
          { status: 400 }
        );
      }

      post.comments.push({
        user:      userId,
        text:      text.trim(),
        createdAt: new Date(),
      });

      await post.save();

      const updated = await Post.findById(postId)
        .populate('comments.user', 'name avatar');

      console.log('✅ Comment added. Total:', updated.comments.length);

      return NextResponse.json({
        success:  true,
        comments: updated.comments,
      });
    }

    // ─── SAVE / UNSAVE ───────────────────────
    if (action === 'save') {
      const alreadySaved = post.saves.some(
        id => id.toString() === userId.toString()
      );

      if (alreadySaved) {
        post.saves = post.saves.filter(
          id => id.toString() !== userId.toString()
        );
      } else {
        post.saves.push(userId);
      }

      await post.save();
      console.log('✅ Save toggled:', !alreadySaved);

      return NextResponse.json({
        success: true,
        saved:   !alreadySaved,
      });
    }

    // ─── SHARE ──────────────────────────────
    if (action === 'share') {
      post.shares = (post.shares || 0) + 1;
      await post.save();
      console.log('✅ Share count:', post.shares);

      return NextResponse.json({
        success: true,
        shares:  post.shares,
      });
    }

    return NextResponse.json(
      { success: false, message: `Unknown action: ${action}` },
      { status: 400 }
    );

  } catch (error) {
    console.error('❌ Post action error:', error);
    return NextResponse.json(
      { success: false, message: 'Something went wrong' },
      { status: 500 }
    );
  }
}

// ─── DELETE: Delete post ──────────────────────
export async function DELETE(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Please login' },
        { status: 401 }
      );
    }

    await connectDB();

    // ✅ Await params for Next.js 16
    const { id: postId } = await params;
    const userId = session.user.id;

    console.log('🗑️ Delete - Post:', postId, '| User:', userId);

    const post = await Post.findById(postId);
    if (!post) {
      return NextResponse.json(
        { success: false, message: 'Post not found' },
        { status: 404 }
      );
    }

    const isOwner = post.author.toString() === userId.toString();
    const isAdmin = session.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { success: false, message: 'Not authorized to delete this post' },
        { status: 403 }
      );
    }

    await Post.findByIdAndDelete(postId);
    console.log('✅ Post deleted:', postId);

    return NextResponse.json({
      success: true,
      message: 'Post deleted!',
    });

  } catch (error) {
    console.error('❌ Delete error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete post' },
      { status: 500 }
    );
  }
}

// ─── GET: Single post ─────────────────────────
export async function GET(request, { params }) {
  try {
    await connectDB();

    // ✅ Await params for Next.js 16
    const { id: postId } = await params;

    const post = await Post.findById(postId)
      .populate('author',        'name avatar role ngoDetails')
      .populate('comments.user', 'name avatar');

    if (!post) {
      return NextResponse.json(
        { success: false, message: 'Post not found' },
        { status: 404 }
      );
    }

    post.views = (post.views || 0) + 1;
    await post.save();

    return NextResponse.json({ success: true, post });

  } catch (error) {
    console.error('❌ Get post error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch post' },
      { status: 500 }
    );
  }
}