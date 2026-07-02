import { Types } from 'mongoose';
import { EventModel } from '../models/Event.js';
import { Booking } from '../models/Booking.js';
import { ApiError } from '../utils/ApiError.js';

// High-level numbers for an organizer across all the events they own.
export async function organizerOverview(organizerId: string) {
  const organizer = new Types.ObjectId(organizerId);

  const events = await EventModel.find({ organizer: organizerId }).sort({ startsAt: 1 });
  const eventIds = events.map((e) => e._id);

  const [checkedInAgg] = await Booking.aggregate([
    { $match: { event: { $in: eventIds }, status: 'checked_in' } },
    { $group: { _id: null, count: { $sum: '$quantity' } } },
  ]);

  const perEvent = events.map((event) => ({
    id: String(event._id),
    title: event.title,
    startsAt: event.startsAt,
    capacity: event.capacity,
    ticketsSold: event.ticketsSold,
    revenue: event.ticketsSold * event.price,
    fillRate: event.capacity > 0 ? event.ticketsSold / event.capacity : 0,
  }));

  return {
    totals: {
      events: events.length,
      published: events.filter((e) => e.status === 'published').length,
      ticketsSold: events.reduce((sum, e) => sum + e.ticketsSold, 0),
      revenue: events.reduce((sum, e) => sum + e.ticketsSold * e.price, 0),
      checkedIn: checkedInAgg?.count ?? 0,
      upcoming: events.filter((e) => e.startsAt.getTime() > Date.now()).length,
    },
    perEvent,
    organizerId: String(organizer),
  };
}

// Detailed stats for a single event, including a per-day booking series.
export async function eventStats(eventId: string, staff: { id: string; role: string }) {
  const event = await EventModel.findById(eventId);
  if (!event) throw new ApiError(404, 'Event not found');
  if (String(event.organizer) !== staff.id && staff.role !== 'admin') {
    throw new ApiError(403, 'You do not manage this event');
  }

  const eventObjectId = new Types.ObjectId(eventId);

  const [statusAgg, byDay] = await Promise.all([
    Booking.aggregate([
      { $match: { event: eventObjectId } },
      { $group: { _id: '$status', count: { $sum: '$quantity' } } },
    ]),
    Booking.aggregate([
      { $match: { event: eventObjectId, status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          tickets: { $sum: '$quantity' },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const statusCounts = Object.fromEntries(
    statusAgg.map((s: { _id: string; count: number }) => [s._id, s.count]),
  ) as Record<string, number>;

  const checkedIn = statusCounts.checked_in ?? 0;

  return {
    event: {
      id: String(event._id),
      title: event.title,
      startsAt: event.startsAt,
      capacity: event.capacity,
      ticketsSold: event.ticketsSold,
      seatsAvailable: Math.max(0, event.capacity - event.ticketsSold),
      price: event.price,
      status: event.status,
    },
    revenue: event.ticketsSold * event.price,
    checkedIn,
    checkInRate: event.ticketsSold > 0 ? checkedIn / event.ticketsSold : 0,
    bookingsByDay: byDay.map((d: { _id: string; tickets: number }) => ({
      date: d._id,
      tickets: d.tickets,
    })),
  };
}
