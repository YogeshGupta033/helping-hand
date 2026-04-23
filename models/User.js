import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    // ─── Basic Info ───────────────────────────
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/,
        'Please enter a valid email',
      ],
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
    },

    phone: {
      type: String,
      trim: true,
      default: '',
    },

    // ─── Role ─────────────────────────────────
    role: {
      type: String,
      enum: ['user', 'ngo', 'volunteer', 'admin'],
      default: 'user',
    },

    // ─── Profile ──────────────────────────────
    avatar: {
      type: String,
      default: '',
    },

    bio: {
      type: String,
      default: '',
      maxlength: [200, 'Bio cannot exceed 200 characters'],
    },

    location: {
      city:    { type: String, default: '' },
      state:   { type: String, default: '' },
      pincode: { type: String, default: '' },
    },

    // ─── Account Status ───────────────────────
    isVerified: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    isBanned: {
      type: Boolean,
      default: false,
    },

    // ─── NGO Details (only if role = ngo) ─────
    ngoDetails: {
      ngoName:            { type: String, default: '' },
      registrationNumber: { type: String, default: '' },
      description:        { type: String, default: '' },
      category: {
        type: String,
        enum: [
          'education',
          'health',
          'food',
          'shelter',
          'environment',
          'women',
          'children',
          'elderly',
          'disaster',
          'other',
        ],
        default: 'other',
      },
      website:    { type: String, default: '' },
      isApproved: { type: Boolean, default: false },
    },

    // ─── Volunteer Details ────────────────────
    volunteerDetails: {
      skills:       [{ type: String }],
      availability: { type: String, default: '' },
      totalHelped:  { type: Number, default: 0 },
    },

    // ─── Stats ────────────────────────────────
    stats: {
      totalDonations: { type: Number, default: 0 },
      totalRequests:  { type: Number, default: 0 },
      totalPosts:     { type: Number, default: 0 },
    },
  },
  {
    timestamps: true, // auto adds createdAt & updatedAt
  }
);

// ─── Prevent model recompilation in Next.js ───
const User = mongoose.models.User || 
             mongoose.model('User', UserSchema);

export default User;