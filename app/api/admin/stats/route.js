import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import HelpRequest from '@/models/HelpRequest';
import Donation from '@/models/Donation';
import Post from '@/models/Post';
import Event from '@/models/Event';
import ItemDonation from '@/models/ItemDonation';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Admin access required' },
        { status: 403 }
      );
    }

    await connectDB();

    // Fetch all stats in parallel
    const [
      totalUsers,
      totalVolunteers,
      totalNGOs,
      totalRequests,
      pendingRequests,
      completedRequests,
      totalDonations,
      totalDonationAmount,
      totalPosts,
      totalEvents,
      totalItemDonations,
      recentUsers,
      recentRequests,
      recentDonations,
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'volunteer' }),
      User.countDocuments({ role: 'ngo' }),
      HelpRequest.countDocuments(),
      HelpRequest.countDocuments({ status: 'pending' }),
      HelpRequest.countDocuments({ status: 'completed' }),
      Donation.countDocuments({ paymentStatus: 'completed' }),
      Donation.aggregate([
        { $match: { paymentStatus: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Post.countDocuments({ isActive: true }),
      Event.countDocuments(),
      ItemDonation.countDocuments(),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt'),
      HelpRequest.find().sort({ createdAt: -1 }).limit(5)
        .populate('createdBy', 'name'),
      Donation.find({ paymentStatus: 'completed' })
        .sort({ createdAt: -1 }).limit(5)
        .populate('donor', 'name'),
    ]);

    const totalAmount = totalDonationAmount[0]?.total || 0;

    return NextResponse.json({
      success: true,
      stats: {
        users: {
          total:      totalUsers + totalVolunteers + totalNGOs,
          public:     totalUsers,
          volunteers: totalVolunteers,
          ngos:       totalNGOs,
        },
        requests: {
          total:     totalRequests,
          pending:   pendingRequests,
          completed: completedRequests,
          active:    totalRequests - completedRequests,
        },
        donations: {
          count:  totalDonations,
          amount: totalAmount,
        },
        content: {
          posts:         totalPosts,
          events:        totalEvents,
          itemDonations: totalItemDonations,
        },
      },
      recent: {
        users:     recentUsers,
        requests:  recentRequests,
        donations: recentDonations,
      },
    });

  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}