import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Event from '@/models/Event';

// ─── GET: Single event ────────────────────────
export async function GET(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;

    const event = await Event.findById(id)
      .populate('organizer',        'name avatar role ngoDetails phone email')
      .populate('attendees.user',   'name avatar');

    if (!event) {
      return NextResponse.json(
        { success: false, message: 'Event not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, event });

  } catch (error) {
    console.error('GET event error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch event' },
      { status: 500 }
    );
  }
}

// ─── POST: Join / Leave event ─────────────────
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
    const { id } = await params;
    const { action } = await request.json();
    const userId = session.user.id;

    const event = await Event.findById(id);
    if (!event) {
      return NextResponse.json(
        { success: false, message: 'Event not found' },
        { status: 404 }
      );
    }

    // ─── JOIN ─────────────────────────────────
    if (action === 'join') {
      const alreadyJoined = event.attendees.some(
        a => a.user.toString() === userId
      );

      if (alreadyJoined) {
        return NextResponse.json(
          { success: false, message: 'Already joined!' },
          { status: 400 }
        );
      }

      if (event.maxAttendees > 0 &&
          event.currentAttendees >= event.maxAttendees) {
        return NextResponse.json(
          { success: false, message: 'Event is full!' },
          { status: 400 }
        );
      }

      event.attendees.push({ user: userId, status: 'going' });
      event.currentAttendees += 1;
      await event.save();

      return NextResponse.json({
        success:  true,
        message:  'You joined the event! 🎉',
        joined:   true,
        attendees: event.currentAttendees,
      });
    }

    // ─── LEAVE ────────────────────────────────
    if (action === 'leave') {
      const attendeeIndex = event.attendees.findIndex(
        a => a.user.toString() === userId
      );

      if (attendeeIndex === -1) {
        return NextResponse.json(
          { success: false, message: 'You have not joined this event' },
          { status: 400 }
        );
      }

      event.attendees.splice(attendeeIndex, 1);
      event.currentAttendees = Math.max(0, event.currentAttendees - 1);
      await event.save();

      return NextResponse.json({
        success:   true,
        message:   'Left the event',
        joined:    false,
        attendees: event.currentAttendees,
      });
    }

    return NextResponse.json(
      { success: false, message: 'Invalid action' },
      { status: 400 }
    );

  } catch (error) {
    console.error('POST event action error:', error);
    return NextResponse.json(
      { success: false, message: 'Action failed' },
      { status: 500 }
    );
  }
}

// ─── DELETE: Cancel event ─────────────────────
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
    const { id } = await params;

    const event = await Event.findById(id);
    if (!event) {
      return NextResponse.json(
        { success: false, message: 'Event not found' },
        { status: 404 }
      );
    }

    const isOwner = event.organizer.toString() === session.user.id;
    const isAdmin = session.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { success: false, message: 'Not authorized' },
        { status: 403 }
      );
    }

    await Event.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: 'Event deleted!',
    });

  } catch (error) {
    console.error('DELETE event error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete event' },
      { status: 500 }
    );
  }
}