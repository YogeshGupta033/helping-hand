import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import ItemDonation from '@/models/ItemDonation';

// ─── GET: Single item ─────────────────────────
export async function GET(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;

    const item = await ItemDonation.findById(id)
      .populate('donor',      'name avatar phone')
      .populate('reservedBy', 'name avatar');

    if (!item) {
      return NextResponse.json(
        { success: false, message: 'Item not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, item });

  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch item' },
      { status: 500 }
    );
  }
}

// ─── PATCH: Reserve / Update status ──────────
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
    const { id }     = await params;
    const { action } = await request.json();

    const item = await ItemDonation.findById(id);
    if (!item) {
      return NextResponse.json(
        { success: false, message: 'Item not found' },
        { status: 404 }
      );
    }

    const isOwner = item.donor.toString() === session.user.id;

    // ─── Reserve Item ──────────────────────────
    if (action === 'reserve') {
      if (item.status !== 'available') {
        return NextResponse.json(
          { success: false, message: 'Item is not available' },
          { status: 400 }
        );
      }
      if (isOwner) {
        return NextResponse.json(
          { success: false, message: 'Cannot reserve your own item' },
          { status: 400 }
        );
      }
      item.status     = 'reserved';
      item.reservedBy = session.user.id;
    }

    // ─── Mark Collected ────────────────────────
    if (action === 'collected' && isOwner) {
      item.status = 'collected';
    }

    // ─── Cancel ───────────────────────────────
    if (action === 'cancel') {
      if (isOwner || item.reservedBy?.toString() === session.user.id) {
        item.status     = 'available';
        item.reservedBy = null;
      }
    }

    await item.save();
    await item.populate('donor',      'name avatar');
    await item.populate('reservedBy', 'name avatar');

    return NextResponse.json({
      success: true,
      message: `Item ${action}d successfully!`,
      item,
    });

  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Action failed' },
      { status: 500 }
    );
  }
}

// ─── DELETE: Delete listing ───────────────────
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

    const item = await ItemDonation.findById(id);
    if (!item) {
      return NextResponse.json(
        { success: false, message: 'Item not found' },
        { status: 404 }
      );
    }

    const isOwner = item.donor.toString() === session.user.id;
    const isAdmin = session.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { success: false, message: 'Not authorized' },
        { status: 403 }
      );
    }

    await ItemDonation.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: 'Item listing deleted!',
    });

  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to delete' },
      { status: 500 }
    );
  }
}