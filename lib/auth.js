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
          // Connect to database
          await connectDB();

          // Find user by email
          const user = await User.findOne({ 
            email: credentials.email 
          }).select('+password');

          // If no user found
          if (!user) {
            throw new Error('No account found with this email');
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
            throw new Error('Incorrect password');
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

  callbacks: {
    // Add extra info to JWT token
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.avatar = user.avatar;
        token.isVerified = user.isVerified;
      }
      return token;
    },

    // Add extra info to session
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.avatar = token.avatar;
        session.user.isVerified = token.isVerified;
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