import mongoose, { Schema, InferSchemaType } from 'mongoose';

const BookingSchema = new Schema(
  {
    unitSlug: { type: String, required: true },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    guests: { type: Number, required: true },
    guestName: { type: String, required: true },
    guestEmail: { type: String, required: true },
    amountUsd: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'paid', 'cancelled'],
      default: 'pending',
      required: true,
    },
    stripeSessionId: { type: String, required: false, unique: true, sparse: true },
  },
  { timestamps: true }
);

export type BookingDocument = InferSchemaType<typeof BookingSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const BookingModel =
  mongoose.models.Booking || mongoose.model('Booking', BookingSchema);
