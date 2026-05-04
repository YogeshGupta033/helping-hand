import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search   = searchParams.get('search');
    const page     = parseInt(searchParams.get('page') || '1');
    const limit    = parseInt(searchParams.get('limit') || '12');

    // Build filter
    const filter = {
      role: 'ngo',
      isActive: true,
      'ngoDetails.isApproved': true,
    };

    if (category && category !== 'all') {
      filter['ngoDetails.category'] = category;
    }

    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { 'ngoDetails.ngoName': new RegExp(search, 'i') },
      ];
    }

    const skip = (page - 1) * limit;

    const ngos = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(filter);

    return NextResponse.json({
      success: true,
      ngos,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        hasMore: skip + ngos.length < total,
      },
    });

  } catch (error) {
    console.error('GET NGOs error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch NGOs' },
      { status: 500 }
    );
  }
}