import { EventModel } from '../models/Event.js';
import { Booking } from '../models/Booking.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { generateTicketCode } from '../utils/ticketCode.js';
import { ticketQrDataUrl } from '../utils/qr.js';
import { sendBookingConfirmation } from './email.service.js';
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
    const booking = await createBookingWithUniqueCode(attendeeId, input);
    // Fire-and-forget: a failed email must never fail the booking.
    void sendConfirmation(attendeeId, reserved, booking.ticketCode, input.quantity).catch(
      (err) => console.error('[email] confirmation failed:', err),
    );
    return booking;
  } catch (error) {
    // Compensating action: give the seats back if the booking could not be saved.
    await EventModel.updateOne({ _id: input.eventId }, { $inc: { ticketsSold: -input.quantity } });
    throw error;
  }
}

async function sendConfirmation(
  attendeeId: string,
  event: { title: string; startsAt: Date },
  ticketCode: string,
  quantity: number,
): Promise<void> {
  const attendee = await User.findById(attendeeId);
  if (!attendee) return;
  await sendBookingConfirmation({
    to: attendee.email,
    attendeeName: attendee.name,
    eventTitle: event.title,
    eventWhen: new Date(event.startsAt).toUTCString(),
    ticketCode,
    quantity,
  });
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
  const bookings = await Booking.find({ attendee: attendeeId })
    .sort({ createdAt: -1 })
    .populate({ path: 'event', populate: { path: 'organizer', select: 'name' } });

  return Promise.all(
    bookings.map(async (booking) => ({
      ...booking.toJSON(),
      qrDataUrl: await ticketQrDataUrl(booking.ticketCode),
    })),
  );
}

export async function getBookingForUser(bookingId: string, userId: string) {
  const booking = await Booking.findById(bookingId).populate('event');
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (String(booking.attendee) !== userId) {
    throw new ApiError(403, 'That is not your booking');
  }
  const qrDataUrl = await ticketQrDataUrl(booking.ticketCode);
  return { ...booking.toJSON(), qrDataUrl };
}

/**
 * Check an attendee in by scanning their ticket code. Only the organizer who
 * owns the event (or an admin) may do this, and a ticket can only be used once.
 */
export async function checkInByCode(
  ticketCode: string,
  staff: { id: string; role: string },
) {
  const booking = await Booking.findOne({ ticketCode }).populate('event');
  if (!booking) throw new ApiError(404, 'No ticket matches that code');

  const event = booking.event as unknown as { organizer: unknown; title: string };
  const ownsEvent = String(event.organizer) === staff.id;
  if (!ownsEvent && staff.role !== 'admin') {
    throw new ApiError(403, 'That ticket is for an event you do not manage');
  }
  if (booking.status === 'cancelled') {
    throw new ApiError(409, 'That ticket was cancelled');
  }
  if (booking.status === 'checked_in') {
    throw new ApiError(409, `Already checked in at ${booking.checkedInAt?.toISOString() ?? 'earlier'}`);
  }

  booking.status = 'checked_in';
  booking.checkedInAt = new Date();
  await booking.save();

  const attendee = await User.findById(booking.attendee);
  return {
    ticketCode: booking.ticketCode,
    attendeeName: attendee?.name ?? 'Attendee',
    eventTitle: event.title,
    quantity: booking.quantity,
    checkedInAt: booking.checkedInAt,
  };
}

export async function listEventAttendees(eventId: string, staff: { id: string; role: string }) {
  const event = await EventModel.findById(eventId);
  if (!event) throw new ApiError(404, 'Event not found');
  if (String(event.organizer) !== staff.id && staff.role !== 'admin') {
    throw new ApiError(403, 'You do not manage this event');
  }
  return Booking.find({ event: eventId, status: { $ne: 'cancelled' } })
    .sort({ createdAt: -1 })
    .populate('attendee', 'name email');
}
