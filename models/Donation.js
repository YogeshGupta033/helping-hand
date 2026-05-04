import mongoose from 'mongoose';

const DonationSchema = new mongoose.Schema(
  {
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    ngo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    ngoName:     { type: String, default: '' },
    ngoCategory: { type: String, default: '' },
    ngoCity:     { type: String, default: '' },

    amount: {
      type: Number,
      required: true,
      min: 1,
    },

    currency:      { type: String, default: 'INR'       },
    paymentMethod: { type: String, default: 'demo'      },
    paymentStatus: { type: String, default: 'completed' },

    razorpayOrderId:   { type: String, default: '' },
    razorpayPaymentId: { type: String, default: '' },

    purpose: {
      type: String,
      default: 'general',
    },

    message:     { type: String,  default: '' },
    isAnonymous: { type: Boolean, default: false },

    platformFee:   { type: Number, default: 0 },
    ngoReceives:   { type: Number, default: 0 },
    receiptNumber: { type: String, default: '' },
  },
  {
    timestamps: true,
  }
);

const Donation =
  mongoose.models.Donation ||
  mongoose.model('Donation', DonationSchema);

export default Donation;