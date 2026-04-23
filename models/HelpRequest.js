import mongoose from 'mongoose';

const HelpRequestSchema = new mongoose.Schema(
  {
    // ─── Basic Info ───────────────────────────
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [10, 'Title must be at least 10 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },

    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [20, 'Description must be at least 20 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },

    // ─── Category ─────────────────────────────
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'food',
        'medical',
        'shelter',
        'education',
        'clothes',
        'financial',
        'disaster',
        'elderly',
        'children',
        'other',
      ],
    },

    // ─── Urgency ──────────────────────────────
    urgency: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },

    // ─── Status ───────────────────────────────
    status: {
      type: String,
      enum: [
        'pending',
        'accepted',
        'in_progress',
        'completed',
        'expired',
        'cancelled',
      ],
      default: 'pending',
    },

    // ─── Who Created ──────────────────────────
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // ─── Who is Helping ───────────────────────
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    // ─── Location ─────────────────────────────
    location: {
      address: { type: String, default: '' },
      city:    { type: String, required: [true, 'City is required'] },
      state:   { type: String, required: [true, 'State is required'] },
      pincode: { type: String, default: '' },
      coordinates: {
        lat: { type: Number, default: null },
        lng: { type: Number, default: null },
      },
    },

    // ─── Media ────────────────────────────────
    images: [{ type: String }],
    videos: [{ type: String }],

    // ─── People Needed ────────────────────────
    peopleCount: {
      type: Number,
      default: 1,
      min: 1,
      max: 1000,
    },

    // ─── Proof of Completion ──────────────────
    completionProof: {
      images:      [{ type: String }],
      description: { type: String, default: '' },
      completedAt: { type: Date, default: null },
    },

    // ─── Engagement ───────────────────────────
    views:  { type: Number, default: 0 },
    shares: { type: Number, default: 0 },

    // ─── Expiry ───────────────────────────────
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },

    // ─── Contact ──────────────────────────────
    contactPhone: { type: String, default: '' },
    isAnonymous:  { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

// ─── Index for faster queries ─────────────────
HelpRequestSchema.index({ status: 1 });
HelpRequestSchema.index({ category: 1 });
HelpRequestSchema.index({ createdBy: 1 });
HelpRequestSchema.index({ 'location.city': 1 });

const HelpRequest =
  mongoose.models.HelpRequest ||
  mongoose.model('HelpRequest', HelpRequestSchema);

export default HelpRequest;