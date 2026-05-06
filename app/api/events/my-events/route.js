import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Event from '@/models/Event';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Please login' },
        { status: 401 }
      );
    }

    await connectDB();

    // Get events organized by user OR joined by user
    const events = await Event.find({
      $or: [
        { organizer: session.user.id },
        { 'attendees.user': session.user.id },
      ],
    })
      .populate('organizer', 'name avatar role ngoDetails')
      .sort({ startDate: 1 });

    return NextResponse.json({ success: true, events });

  } catch (error) {
    console.error('My events error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch events' },
      { status: 500 }
    );
  }
}