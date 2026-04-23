import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import HelpRequest from '@/models/HelpRequest';

// ─── GET: Single help request ─────────────────
export async function GET(request, context) {
  try {
    const params = await context.params;

    await connectDB();

    const helpRequest = await HelpRequest.findById(params.id)
      .populate('createdBy', 'name avatar role phone')
      .populate('assignedTo', 'name avatar role');

    if (!helpRequest) {
      return NextResponse.json(
        { success: false, message: 'Request not found' },
        { status: 404 }
      );
    }

    // Increment views atomically
    await HelpRequest.findByIdAndUpdate(params.id, { $inc: { views: 1 } });

    return NextResponse.json({ success: true, helpRequest });

  } catch (error) {
    console.error('GET single request error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch request' },
      { status: 500 }
    );
  }
}

// ─── PATCH: Update status ─────────────────────
export async function PATCH(request, context) {
  try {
    const params = await context.params;

    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Please login first' },
        { status: 401 }
      );
    }

    await connectDB();

    const body = await request.json();
    const { status, completionProof } = body;

    const helpRequest = await HelpRequest.findById(params.id);

    if (!helpRequest) {
      return NextResponse.json(
        { success: false, message: 'Request not found' },
        { status: 404 }
      );
    }

    // Define allowed transitions
    const allowedTransitions = {
      pending: ['accepted', 'cancelled'],
      accepted: ['in_progress'],
      in_progress: ['completed'],
    };

    if (status) {
      if (!allowedTransitions[helpRequest.status]?.includes(status)) {
        return NextResponse.json(
          { success: false, message: 'Invalid status transition' },
          { status: 400 }
        );
      }

      // Authorization checks
      if (status === 'accepted' && helpRequest.createdBy.toString() === session.user.id) {
        return NextResponse.json(
          { success: false, message: 'You cannot accept your own request' },
          { status: 403 }
        );
      }

      if (status === 'completed' && helpRequest.assignedTo?.toString() !== session.user.id) {
        return NextResponse.json(
          { success: false, message: 'Only the assigned helper can mark as completed' },
          { status: 403 }
        );
      }

      helpRequest.status = status;

      if (status === 'accepted') {
        helpRequest.assignedTo = session.user.id;
      }

      if (status === 'completed' && completionProof) {
        const { url, notes, submittedBy } = completionProof;
        helpRequest.completionProof = {
          url: url || '',
          notes: notes || '',
          submittedBy: submittedBy || session.user.id,
          completedAt: new Date(),
        };
      }
    }

    await helpRequest.save();

    await helpRequest.populate('createdBy', 'name avatar role');
    await helpRequest.populate('assignedTo', 'name avatar');

    return NextResponse.json({
      success: true,
      message: 'Request updated successfully!',
      helpRequest,
    });

  } catch (error) {
    console.error('PATCH request error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update request' },
      { status: 500 }
    );
  }
}

// ─── DELETE: Cancel request ───────────────────
export async function DELETE(request, context) {
  try {
    const params = await context.params;

    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Please login first' },
        { status: 401 }
      );
    }

    await connectDB();

    const helpRequest = await HelpRequest.findById(params.id);

    if (!helpRequest) {
      return NextResponse.json(
        { success: false, message: 'Request not found' },
        { status: 404 }
      );
    }

    // Only creator or admin
    if (
      helpRequest.createdBy.toString() !== session.user.id &&
      session.user.role !== 'admin'
    ) {
      return NextResponse.json(
        { success: false, message: 'Not authorized' },
        { status: 403 }
      );
    }

    await HelpRequest.findByIdAndDelete(params.id);

    return NextResponse.json({
      success: true,
      message: 'Request deleted successfully',
    });

  } catch (error) {
    console.error('DELETE request error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete request' },
      { status: 500 }
    );
  }
}