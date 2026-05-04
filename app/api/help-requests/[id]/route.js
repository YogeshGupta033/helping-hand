import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import HelpRequest from '@/models/HelpRequest';

export async function GET(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;

    const helpRequest = await HelpRequest.findById(id)
      .populate('createdBy',  'name avatar role phone')
      .populate('assignedTo', 'name avatar role');

    if (!helpRequest) {
      return NextResponse.json(
        { success: false, message: 'Request not found' },
        { status: 404 }
      );
    }

    helpRequest.views += 1;
    await helpRequest.save();

    return NextResponse.json({ success: true, helpRequest });

  } catch (error) {
    console.error('GET request error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch request' },
      { status: 500 }
    );
  }
}

export async function PATCH(request, { params }) {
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

    const body = await request.json();
    const { status, completionProof } = body;

    const helpRequest = await HelpRequest.findById(id);
    if (!helpRequest) {
      return NextResponse.json(
        { success: false, message: 'Request not found' },
        { status: 404 }
      );
    }

    if (status) {
      helpRequest.status = status;
      if (status === 'accepted') {
        helpRequest.assignedTo = session.user.id;
      }
      if (status === 'completed' && completionProof) {
        helpRequest.completionProof = {
          ...completionProof,
          completedAt: new Date(),
        };
      }
    }

    await helpRequest.save();
    await helpRequest.populate('createdBy',  'name avatar role');
    await helpRequest.populate('assignedTo', 'name avatar');

    return NextResponse.json({
      success: true,
      message: 'Updated successfully!',
      helpRequest,
    });

  } catch (error) {
    console.error('PATCH request error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update' },
      { status: 500 }
    );
  }
}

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

    const helpRequest = await HelpRequest.findById(id);
    if (!helpRequest) {
      return NextResponse.json(
        { success: false, message: 'Request not found' },
        { status: 404 }
      );
    }

    const isOwner = helpRequest.createdBy.toString() === session.user.id;
    const isAdmin = session.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { success: false, message: 'Not authorized' },
        { status: 403 }
      );
    }

    await HelpRequest.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: 'Request deleted!',
    });

  } catch (error) {
    console.error('DELETE request error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete' },
      { status: 500 }
    );
  }
}