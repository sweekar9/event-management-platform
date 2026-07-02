import { EventModel } from '../models/Event.js';
import { Booking } from '../models/Booking.js';
import { ApiError } from '../utils/ApiError.js';
import { generateTicketCode } from '../utils/ticketCode.js';
import type { CreateBookingInput } from '../validators/booking.validators.js';

/**
 * Reserve seats and create a booking.
 *
 * The seat count is decremented with a single conditional update
 * (`ticketsSold + quantity <= capacity`) so two concurrent bookings can never
 * oversell the event — the database enforces the invariant, not the app. If the
 * booking row then fails to persist, the reservation is compensated back.
 */
export async function createBooking(attendeeId: string, input: CreateBookingInput) {
  const reserved = await EventModel.findOneAndUpdate(
    {
      _id: input.eventId,
      status: 'published',
      $expr: { $lte: [{ $add: ['$ticketsSold', input.quantity] }, '$capacity'] },
    },
    { $inc: { ticketsSold: input.quantity } },
    { new: true },
  );

  if (!reserved) {
    // Distinguish "sold out" from "no such published event" for a clearer message.
    const exists = await EventModel.exists({ _id: input.eventId, status: 'published' });
    throw new ApiError(exists ? 409 : 404, exists ? 'Not enough seats available' : 'Event not found');
  }

  try {
    return await createBookingWithUniqueCode(attendeeId, input);
  } catch (error) {
    // Compensating action: give the seats back if the booking could not be saved.
    await EventModel.updateOne({ _id: input.eventId }, { $inc: { ticketsSold: -input.quantity } });
    throw error;
  }
}

async function createBookingWithUniqueCode(attendeeId: string, input: CreateBookingInput) {
  // Retry a couple of times in the astronomically unlikely case of a code clash.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await Booking.create({
        event: input.eventId,
        attendee: attendeeId,
        ticketCode: generateTicketCode(),
        quantity: input.quantity,
        status: 'confirmed',
      });
    } catch (error) {
      const isDup = typeof error === 'object' && error !== null && (error as { code?: number }).code === 11000;
      if (!isDup || attempt === 2) throw error;
    }
  }
  throw new ApiError(500, 'Could not allocate a ticket code');
}

export async function listAttendeeBookings(attendeeId: string) {
  return Booking.find({ attendee: attendeeId })
    .sort({ createdAt: -1 })
    .populate({ path: 'event', populate: { path: 'organizer', select: 'name' } });
}

export async function getBookingForUser(bookingId: string, userId: string) {
  const booking = await Booking.findById(bookingId).populate('event');
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (String(booking.attendee) !== userId) {
    throw new ApiError(403, 'That is not your booking');
  }
  return booking;
}
