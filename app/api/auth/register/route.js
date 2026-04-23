import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
export async function POST(request) {
  try {
    // Get data from request
    const { 
      name, 
      email, 
      password, 
      role,
      phone,
      ngoName,
      registrationNumber 
    } = await request.json();

    // Validate required fields
    if (!name || !email || !password || !role) {
      return NextResponse.json(
        { success: false, message: 'All fields are required' },
        { status: 400 }
      );
    }

    // Connect to database
    await connectDB();

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: 'Email already registered' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user object
    const userData = {
      name,
      email,
      password: hashedPassword,
      role,
      phone: phone || '',
    };

    // Add NGO details if role is ngo
    if (role === 'ngo') {
      userData.ngoDetails = {
        ngoName: ngoName || '',
        registrationNumber: registrationNumber || '',
        isApproved: false,
      };
    }

    // Save user to database
    const user = await User.create(userData);

    // Return success (never return password!)
    return NextResponse.json(
      { 
        success: true, 
        message: 'Account created successfully!',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        }
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { success: false, message: 'Something went wrong' },
      { status: 500 }
    );
  }
}