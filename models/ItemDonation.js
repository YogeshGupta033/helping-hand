import mongoose from 'mongoose';

const ItemDonationSchema = new mongoose.Schema(
  {
    // ─── Donor ────────────────────────────────
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // ─── Item Details ─────────────────────────
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: 500,
    },

    category: {
      type: String,
      enum: [
        'clothes', 'food', 'furniture', 'electronics',
        'books', 'toys', 'medical', 'utensils', 'other',
      ],
      required: true,
    },

    condition: {
      type: String,
      enum: ['new', 'like_new', 'good', 'fair'],
      required: true,
    },

    quantity:     { type: Number, default: 1, min: 1 },
    quantityUnit: { type: String, default: 'pieces'  },

    // ─── Images ───────────────────────────────
    images: [{ type: String }],

    // ─── Pickup Details ───────────────────────
    pickupAddress: { type: String, default: '' },
    city:          { type: String, required: true },
    state:         { type: String, required: true },
    pincode:       { type: String, default: '' },

    pickupAvailable: { type: Boolean, default: true  },
    deliveryAvailable:{ type: Boolean, default: false },

    // ─── Status ───────────────────────────────
    status: {
      type: String,
      enum: ['available', 'reserved', 'collected', 'cancelled'],
      default: 'available',
    },

    // ─── Receiver ─────────────────────────────
    reservedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    contactPhone: { type: String, default: '' },
    isAnonymous:  { type: Boolean, default: false },
  },
  { timestamps: true }
);

ItemDonationSchema.index({ status: 1 });
ItemDonationSchema.index({ category: 1 });
ItemDonationSchema.index({ city: 1 });

const ItemDonation =
  mongoose.models.ItemDonation ||
  mongoose.model('ItemDonation', ItemDonationSchema);

export default ItemDonation;