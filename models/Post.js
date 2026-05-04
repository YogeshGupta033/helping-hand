import mongoose from 'mongoose';

const PostSchema = new mongoose.Schema(
  {
    // ─── Author ───────────────────────────────
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // ─── Content ──────────────────────────────
    content: {
      type: String,
      required: [true, 'Post content is required'],
      trim: true,
      maxlength: [1000, 'Post cannot exceed 1000 characters'],
    },

    // ─── Post Type ────────────────────────────
    type: {
      type: String,
      enum: ['general', 'help', 'donation', 'awareness', 'success', 'event'],
      default: 'general',
    },

    // ─── Media ────────────────────────────────
    images: [{ type: String }],
    video:  { type: String, default: '' },

    // ─── Location ─────────────────────────────
    location: {
      city:  { type: String, default: '' },
      state: { type: String, default: '' },
    },

    // ─── Tags ─────────────────────────────────
    tags: [{ type: String }],

    // ─── Engagement ───────────────────────────
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],

    comments: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        text: {
          type: String,
          required: true,
          maxlength: 500,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    shares: { type: Number, default: 0 },
    saves:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    views:  { type: Number, default: 0 },

    // ─── Status ───────────────────────────────
    isActive:  { type: Boolean, default: true  },
    isReported:{ type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

// ─── Indexes ──────────────────────────────────
PostSchema.index({ author: 1 });
PostSchema.index({ type: 1 });
PostSchema.index({ createdAt: -1 });

const Post =
  mongoose.models.Post ||
  mongoose.model('Post', PostSchema);

export default Post;