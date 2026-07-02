import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';

const bookingSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    attendee: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    ticketCode: { type: String, required: true, unique: true, index: true },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    status: {
      type: String,
      enum: ['confirmed', 'checked_in', 'cancelled'],
      default: 'confirmed',
      index: true,
    },
    checkedInAt: { type: Date, default: null },
  },
  { timestamps: true },
);

bookingSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret: Record<string, unknown>) {
    delete ret._id;
    return ret;
  },
});

export type BookingDoc = HydratedDocument<InferSchemaType<typeof bookingSchema>>;
export const Booking = model('Booking', bookingSchema);
