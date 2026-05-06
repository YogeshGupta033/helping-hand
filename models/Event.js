import mongoose from 'mongoose';

const EventSchema = new mongoose.Schema(
  {
    // ─── Basic Info ───────────────────────────
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: 1000,
    },

    // ─── Organizer ────────────────────────────
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // ─── Category ─────────────────────────────
    category: {
      type: String,
      enum: [
        'food_drive', 'medical_camp', 'education',
        'clothes_drive', 'tree_plantation', 'blood_donation',
        'awareness', 'fundraiser', 'volunteer_meet', 'other',
      ],
      required: true,
    },

    // ─── Date & Time ──────────────────────────
    startDate: { type: Date, required: true },
    endDate:   { type: Date, required: true },
    startTime: { type: String, default: '' },
    endTime:   { type: String, default: '' },

    // ─── Location ─────────────────────────────
    location: {
      address: { type: String, default: '' },
      city:    { type: String, required: true },
      state:   { type: String, required: true },
      pincode: { type: String, default: '' },
      isOnline:{ type: Boolean, default: false },
      meetLink:{ type: String, default: '' },
    },

    // ─── Capacity ─────────────────────────────
    maxAttendees:     { type: Number, default: 0 },
    currentAttendees: { type: Number, default: 0 },

    // ─── Attendees ────────────────────────────
    attendees: [
      {
        user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        joinedAt: { type: Date, default: Date.now },
        status:   { type: String, enum: ['going', 'maybe', 'not_going'], default: 'going' },
      },
    ],

    // ─── Media ────────────────────────────────
    coverImage: { type: String, default: '' },
    images:     [{ type: String }],

    // ─── Status ───────────────────────────────
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming',
    },

    isFree:         { type: Boolean, default: true  },
    registrationFee:{ type: Number,  default: 0     },
    isActive:       { type: Boolean, default: true  },
    tags:           [{ type: String }],
  },
  { timestamps: true }
);

EventSchema.index({ startDate: 1 });
EventSchema.index({ status: 1 });
EventSchema.index({ 'location.city': 1 });

const Event =
  mongoose.models.Event ||
  mongoose.model('Event', EventSchema);

export default Event;