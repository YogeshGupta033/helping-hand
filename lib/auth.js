import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import connectDB from './mongodb';
import User from '@/models/User';

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },

      async authorize(credentials) {
        try {
          // Validate credentials
          if (!credentials || !credentials.email || !credentials.password) {
            throw new Error('Invalid credentials');
          }

          // Connect to database
          await connectDB();

          // Find user by email
          const user = await User.findOne({ 
            email: credentials.email 
          }).select('+password');

          // If no user found, perform dummy compare to prevent timing attacks
          if (!user) {
            await bcrypt.compare(credentials.password, '$2a$12$dummyhashtopreventtimingattacks');
            throw new Error('Invalid email or password');
          }

          // Check if user is banned
          if (user.isBanned) {
            throw new Error('Your account has been banned');
          }

          // Check password
          const isPasswordCorrect = await bcrypt.compare(
            credentials.password,
            user.password
          );

          if (!isPasswordCorrect) {
            throw new Error('Invalid email or password');
          }

          // Return user object
          return {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
            isVerified: user.isVerified,
          };

        } catch (error) {
          throw new Error(error.message);
        }
      },
    }),
  ],
// Find the callbacks section and update jwt callback:
callbacks: {
  async jwt({ token, user }) {
    if (user) {
      token.id   = user.id;
      token.role = user.role;  // ✅ Add role to token
    }

    // ✅ Always refresh role from DB
    if (token.id) {
      try {
        await connectDB();
        const dbUser = await User.findById(token.id).select('role isActive isBanned');
        if (dbUser) {
          token.role     = dbUser.role;
          token.isActive = dbUser.isActive;
          token.isBanned = dbUser.isBanned;
        }
      } catch (error) {
        console.error('JWT callback error:', error);
      }
    }

    return token;
  },

  async session({ session, token }) {
    if (token) {
      session.user.id       = token.id;
      session.user.role     = token.role;
      session.user.isActive = token.isActive;
      session.user.isBanned = token.isBanned;
    }
    return session;
  },
},

  pages: {
    signIn: '/login',        // Custom login page
    error: '/login',         // Error page
  },

  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  secret: process.env.NEXTAUTH_SECRET,
};