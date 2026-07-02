import { EventModel } from '../models/Event.js';
import { ApiError } from '../utils/ApiError.js';
import type { CreateEventInput, UpdateEventInput } from '../validators/event.validators.js';
import type { Role } from '../models/User.js';

export async function listPublishedEvents() {
  return EventModel.find({ status: 'published' })
    .sort({ startsAt: 1 })
    .populate('organizer', 'name');
}

export async function getEventById(id: string) {
  const event = await EventModel.findById(id).populate('organizer', 'name');
  if (!event) throw new ApiError(404, 'Event not found');
  return event;
}

export async function listOrganizerEvents(organizerId: string) {
  return EventModel.find({ organizer: organizerId }).sort({ createdAt: -1 });
}

export async function createEvent(organizerId: string, input: CreateEventInput) {
  return EventModel.create({ ...input, organizer: organizerId });
}

export async function updateEvent(
  eventId: string,
  user: { id: string; role: Role },
  input: UpdateEventInput,
) {
  const event = await EventModel.findById(eventId);
  if (!event) throw new ApiError(404, 'Event not found');

  const isOwner = String(event.organizer) === user.id;
  if (!isOwner && user.role !== 'admin') {
    throw new ApiError(403, 'You can only edit your own events');
  }
  // Capacity may not drop below tickets already sold.
  if (input.capacity !== undefined && input.capacity < event.ticketsSold) {
    throw new ApiError(422, `Capacity cannot be below tickets already sold (${event.ticketsSold})`);
  }

  Object.assign(event, input);
  await event.save();
  return event;
}
