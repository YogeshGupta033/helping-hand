import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import HelpRequest from '@/models/HelpRequest';

// ─── GET: Fetch all help requests ─────────────
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const status   = searchParams.get('status') || 'pending';
    const urgency  = searchParams.get('urgency');
    const city     = searchParams.get('city');
    let page     = parseInt(searchParams.get('page') || '1');
    let limit    = parseInt(searchParams.get('limit') || '10');

    // Validate and clamp pagination
    if (isNaN(page) || page < 1) page = 1;
    if (isNaN(limit) || limit < 1) limit = 10;
    if (limit > 100) limit = 100;

    // Build filter object
    const filter = { status };
    if (category && category !== 'all') filter.category = category;
    if (urgency  && urgency  !== 'all') filter.urgency  = urgency;
    if (city) {
      const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter['location.city'] = new RegExp(escapeRegExp(city), 'i');
    }

    const skip = (page - 1) * limit;

    // Fetch requests with user info
    const requests = await HelpRequest.find(filter)
      .populate('createdBy', 'name avatar role')
      .populate('assignedTo', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await HelpRequest.countDocuments(filter);

    return NextResponse.json({
      success: true,
      requests,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        hasMore: skip + requests.length < total,
      },
    });

  } catch (error) {
    console.error('GET help requests error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch requests' },
      { status: 500 }
    );
  }
}

// ─── POST: Create new help request ────────────
export async function POST(request) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Please login first' },
        { status: 401 }
      );
    }

    await connectDB();

    const body = await request.json();
    const {
      title,
      description,
      category,
      urgency,
      location,
      peopleCount,
      contactPhone,
      isAnonymous,
    } = body;

    // Validate required fields
    if (!title || !description || !category || !location?.city || !location?.state) {
      return NextResponse.json(
        { success: false, message: 'Please fill all required fields' },
        { status: 400 }
      );
    }

    // Create help request
    const helpRequest = await HelpRequest.create({
      title,
      description,
      category,
      urgency:      urgency || 'medium',
      location,
      peopleCount:  peopleCount || 1,
      contactPhone: contactPhone || '',
      isAnonymous:  isAnonymous || false,
      createdBy:    session.user.id,
      status:       'pending',
    });

    // Populate user info before returning
    await helpRequest.populate('createdBy', 'name avatar role');

    console.log('✅ Help request created:', helpRequest._id);

    return NextResponse.json(
      {
        success: true,
        message: 'Help request posted successfully!',
        helpRequest,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('POST help request error:', error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return NextResponse.json(
        { success: false, message: messages[0] },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: 'Failed to create request' },
      { status: 500 }
    );
  }
}