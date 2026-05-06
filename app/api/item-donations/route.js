import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import ItemDonation from '@/models/ItemDonation';

// ─── GET: Fetch item donations ────────────────
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const city     = searchParams.get('city');
    const status   = searchParams.get('status') || 'available';
    const mine     = searchParams.get('mine');
    const page     = parseInt(searchParams.get('page')  || '1');
    const limit    = parseInt(searchParams.get('limit') || '12');

    const session = await getServerSession(authOptions);

    const filter = {};
    if (status)                         filter.status   = status;
    if (category && category !== 'all') filter.category = category;
    if (city)    filter.city = new RegExp(city, 'i');
    if (mine && session) filter.donor = session.user.id;

    const skip  = (page - 1) * limit;
    const items = await ItemDonation.find(filter)
      .populate('donor',      'name avatar')
      .populate('reservedBy', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await ItemDonation.countDocuments(filter);

    return NextResponse.json({
      success: true,
      items,
      pagination: {
        total,
        page,
        pages:   Math.ceil(total / limit),
        hasMore: skip + items.length < total,
      },
    });

  } catch (error) {
    console.error('GET item donations error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch items' },
      { status: 500 }
    );
  }
}

// ─── POST: Create item donation ───────────────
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
      title, description, category, condition,
      quantity, quantityUnit, city, state,
      pickupAddress, pincode, pickupAvailable,
      deliveryAvailable, contactPhone, isAnonymous,
    } = body;

    if (!title || !description || !category || !condition || !city || !state) {
      return NextResponse.json(
        { success: false, message: 'Please fill all required fields' },
        { status: 400 }
      );
    }

    const item = await ItemDonation.create({
      donor:            session.user.id,
      title,
      description,
      category,
      condition,
      quantity:         quantity    || 1,
      quantityUnit:     quantityUnit || 'pieces',
      city,
      state,
      pickupAddress:    pickupAddress    || '',
      pincode:          pincode          || '',
      pickupAvailable:  pickupAvailable  !== false,
      deliveryAvailable:deliveryAvailable || false,
      contactPhone:     contactPhone     || '',
      isAnonymous:      isAnonymous      || false,
      status:           'available',
    });

    await item.populate('donor', 'name avatar');

    console.log('✅ Item donation created:', item._id);

    return NextResponse.json(
      { success: true, message: 'Item listed for donation!', item },
      { status: 201 }
    );

  } catch (error) {
    console.error('POST item donation error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create listing' },
      { status: 500 }
    );
  }
}