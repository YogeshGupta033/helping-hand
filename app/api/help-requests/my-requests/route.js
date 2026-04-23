import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import HelpRequest from '@/models/HelpRequest';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Please login first' },
        { status: 401 }
      );
    }

    await connectDB();

    const requests = await HelpRequest.find({ createdBy: session.user.id })
      .populate('assignedTo', 'name avatar role')
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, requests });

  } catch (error) {
    console.error('My requests error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch requests' },
      { status: 500 }
    );
  }
}