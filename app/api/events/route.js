import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Event from '@/models/Event';

// ─── GET: Fetch events ────────────────────────
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const city     = searchParams.get('city');
    const status   = searchParams.get('status') || 'upcoming';
    const page     = parseInt(searchParams.get('page')  || '1');
    const limit    = parseInt(searchParams.get('limit') || '10');

    const filter = { isActive: true };
    if (status)                        filter.status = status;
    if (category && category !== 'all') filter.category = category;
    if (city) filter['location.city'] = new RegExp(city, 'i');

    const skip   = (page - 1) * limit;
    const events = await Event.find(filter)
      .populate('organizer', 'name avatar role ngoDetails')
      .sort({ startDate: 1 })
      .skip(skip)
      .limit(limit);

    const total = await Event.countDocuments(filter);

    return NextResponse.json({
      success: true,
      events,
      pagination: {
        total,
        page,
        pages:   Math.ceil(total / limit),
        hasMore: skip + events.length < total,
      },
    });

  } catch (error) {
    console.error('GET events error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch events' },
      { status: 500 }
    );
  }
}

// ─── POST: Create event ───────────────────────
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Please login' },
        { status: 401 }
      );
    }

    await connectDB();

    const body = await request.json();
    const {
      title, description, category,
      startDate, endDate, startTime, endTime,
      location, maxAttendees, isFree,
      registrationFee, tags,
    } = body;

    // Validate
    if (!title || !description || !category || !startDate || !location?.city) {
      return NextResponse.json(
        { success: false, message: 'Please fill all required fields' },
        { status: 400 }
      );
    }

    const event = await Event.create({
      title,
      description,
      category,
      organizer:       session.user.id,
      startDate:       new Date(startDate),
      endDate:         new Date(endDate || startDate),
      startTime:       startTime || '',
      endTime:         endTime   || '',
      location,
      maxAttendees:    maxAttendees || 0,
      isFree:          isFree !== false,
      registrationFee: registrationFee || 0,
      tags:            tags || [],
      status:          'upcoming',
    });

    await event.populate('organizer', 'name avatar role ngoDetails');

    console.log('✅ Event created:', event._id);

    return NextResponse.json(
      { success: true, message: 'Event created!', event },
      { status: 201 }
    );

  } catch (error) {
    console.error('POST event error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create event' },
      { status: 500 }
    );
  }
}