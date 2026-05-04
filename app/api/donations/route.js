import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongodb';
import Donation from '@/models/Donation';
import User from '@/models/User';
import mongoose from 'mongoose';

// ─── Dummy NGO Data ────────────────────────────
const dummyNGOs = {
  ngo1: { name: 'Care Foundation',        category: 'education',   city: 'Mumbai'    },
  ngo2: { name: 'Hope Medical Trust',     category: 'health',      city: 'Delhi'     },
  ngo3: { name: 'Green Earth Foundation', category: 'environment', city: 'Bangalore' },
  ngo4: { name: 'Bal Shakti Trust',       category: 'children',    city: 'Pune'      },
  ngo5: { name: 'Annadaata Food Bank',    category: 'food',        city: 'Chennai'   },
  ngo6: { name: 'Shelter India',          category: 'shelter',     city: 'Jaipur'    },
};

// ─── Helper: Generate Receipt Number ──────────
const generateReceipt = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random    = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `HH-${timestamp}-${random}`;
};

// ─── Helper: Check valid MongoDB ObjectId ──────
const isValidObjectId = (id) => {
  if (!id) return false;
  return mongoose.Types.ObjectId.isValid(id) &&
         String(new mongoose.Types.ObjectId(id)) === String(id);
};

// ─── Helper: Check dummy NGO ──────────────────
const isDummyNGO = (id) => {
  if (!id) return false;
  return String(id).startsWith('ngo') && !isValidObjectId(id);
};

// ─── GET: My Donations ────────────────────────
export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Please login' },
        { status: 401 }
      );
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'sent';

    const filter = type === 'sent'
      ? { donor: session.user.id }
      : { ngo: session.user.id };

    const donations = await Donation.find(filter)
      .populate('donor', 'name avatar email')
      .sort({ createdAt: -1 });

    const totalAmount = donations
      .filter(d => d.paymentStatus === 'completed')
      .reduce((sum, d) => sum + d.amount, 0);

    return NextResponse.json({
      success: true,
      donations,
      totalAmount,
    });

  } catch (error) {
    console.error('GET donations error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch donations' },
      { status: 500 }
    );
  }
}

// ─── POST: Create Donation ────────────────────
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Please login first' },
        { status: 401 }
      );
    }

    await connectDB();

    const body = await request.json();
    const { ngoId, amount, purpose, message, isAnonymous } = body;

    // ─── Validate ─────────────────────────────
    if (!ngoId) {
      return NextResponse.json(
        { success: false, message: 'Please select an NGO' },
        { status: 400 }
      );
    }

    const donationAmount = Number(amount);
    if (!donationAmount || donationAmount < 1) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid amount' },
        { status: 400 }
      );
    }

    // ─── Calculate Fees ────────────────────────
    const platformFee  = Math.round(donationAmount * 0.10);
    const ngoReceives  = donationAmount - platformFee;
    const receiptNumber = generateReceipt();

    // ─── Build Donation Object ─────────────────
    const donationData = {
      donor:         session.user.id,
      amount:        donationAmount,
      purpose:       purpose     || 'general',
      message:       message     || '',
      isAnonymous:   isAnonymous || false,
      paymentStatus: 'completed',
      paymentMethod: 'demo',
      platformFee,
      ngoReceives,
      receiptNumber,
    };

    // ─── Dummy NGO ─────────────────────────────
    if (isDummyNGO(ngoId)) {
      const dummyInfo = dummyNGOs[ngoId];

      if (!dummyInfo) {
        return NextResponse.json(
          { success: false, message: 'NGO not found' },
          { status: 404 }
        );
      }

      donationData.ngoName     = dummyInfo.name;
      donationData.ngoCategory = dummyInfo.category;
      donationData.ngoCity     = dummyInfo.city;
      // ngo stays null for dummy NGOs

    // ─── Real MongoDB NGO ──────────────────────
    } else if (isValidObjectId(ngoId)) {
      const ngo = await User.findById(ngoId);

      if (!ngo || ngo.role !== 'ngo') {
        return NextResponse.json(
          { success: false, message: 'NGO not found' },
          { status: 404 }
        );
      }

      donationData.ngo         = ngoId;
      donationData.ngoName     = ngo.ngoDetails?.ngoName || ngo.name;
      donationData.ngoCategory = ngo.ngoDetails?.category || '';
      donationData.ngoCity     = ngo.location?.city || '';

    } else {
      return NextResponse.json(
        { success: false, message: 'Invalid NGO' },
        { status: 400 }
      );
    }

    // ─── Save to MongoDB ───────────────────────
    console.log('💾 Saving donation...');
    const donation = await Donation.create(donationData);
    console.log('✅ Saved! Receipt:', donation.receiptNumber);

    // ─── Update User Stats ─────────────────────
    await User.findByIdAndUpdate(session.user.id, {
      $inc: { 'stats.totalDonations': 1 },
    });

    // ─── Return Response ───────────────────────
    return NextResponse.json(
      {
        success: true,
        message: `Donation of ₹${donationAmount} successful! 🎉`,
        donation: {
          _id:           donation._id,
          amount:        donation.amount,
          ngoName:       donation.ngoName,
          ngoCategory:   donation.ngoCategory,
          purpose:       donation.purpose,
          message:       donation.message,
          isAnonymous:   donation.isAnonymous,
          paymentStatus: donation.paymentStatus,
          receiptNumber: donation.receiptNumber,
          platformFee:   donation.platformFee,
          ngoReceives:   donation.ngoReceives,
          createdAt:     donation.createdAt,
        },
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('POST donation error:', error);
    console.error('Error details:', error.message);
    return NextResponse.json(
      { success: false, message: 'Donation failed. Please try again.' },
      { status: 500 }
    );
  }
}