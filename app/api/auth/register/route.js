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

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Validate role
    const allowedRoles = ['user', 'moderator', 'ngo'];
    if (!allowedRoles.includes(role)) {
      return NextResponse.json(
        { success: false, message: 'Invalid role' },
        { status: 400 }
      );
    }

    // Validate email format
    if (!/\S+@\S+\.\S+/.test(normalizedEmail)) {
      return NextResponse.json(
        { success: false, message: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Validate password strength
    if (password.length < 6 || !/\d/.test(password) || !/[a-zA-Z]/.test(password)) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 6 characters and contain at least one letter and one number' },
        { status: 400 }
      );
    }

    // Connect to database
    await connectDB();

    // Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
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
      email: normalizedEmail,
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