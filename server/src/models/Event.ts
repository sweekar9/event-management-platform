import { Schema, model, type InferSchemaType, type HydratedDocument, Types } from 'mongoose';

const eventSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    venue: { type: String, required: true, trim: true },
    startsAt: { type: Date, required: true },
    capacity: { type: Number, required: true, min: 1 },
    ticketsSold: { type: Number, default: 0, min: 0 },
    price: { type: Number, default: 0, min: 0 },
    organizer: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: {
      type: String,
      enum: ['draft', 'published', 'cancelled'],
      default: 'draft',
      index: true,
    },
  },
  { timestamps: true },
);

eventSchema.virtual('seatsAvailable').get(function (this: { capacity: number; ticketsSold: number }) {
  return Math.max(0, this.capacity - this.ticketsSold);
});

eventSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret: Record<string, unknown>) {
    delete ret._id;
    return ret;
  },
});

export type EventDoc = HydratedDocument<InferSchemaType<typeof eventSchema>> & {
  seatsAvailable: number;
};
export const EventModel = model('Event', eventSchema);
export type EventId = Types.ObjectId;
