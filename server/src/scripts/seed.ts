/**
 * Seeds the database with demo accounts, events, and bookings.
 *
 * Run with: npm run seed
 * Requires a running MongoDB (see MONGODB_URI in .env).
 *
 * All demo accounts use the password: password
 */
import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { User } from '../models/User.js';
import { EventModel } from '../models/Event.js';
import { Booking } from '../models/Booking.js';
import { generateTicketCode } from '../utils/ticketCode.js';

const PASSWORD = 'password';

async function seed(): Promise<void> {
  await connectDatabase();
  console.log('[seed] clearing existing data…');
  await Promise.all([User.deleteMany({}), EventModel.deleteMany({}), Booking.deleteMany({})]);

  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  const [admin, organizer, ...attendees] = await User.create([
    { name: 'Ada Admin', email: 'admin@events.test', passwordHash, role: 'admin' },
    { name: 'Olive Organizer', email: 'organizer@events.test', passwordHash, role: 'organizer' },
    { name: 'Sam Attendee', email: 'attendee@events.test', passwordHash, role: 'attendee' },
    { name: 'Mia Chen', email: 'mia@events.test', passwordHash, role: 'attendee' },
    { name: 'Leo Novak', email: 'leo@events.test', passwordHash, role: 'attendee' },
    { name: 'Aria Patel', email: 'aria@events.test', passwordHash, role: 'attendee' },
  ]);

  const daysFromNow = (d: number) => new Date(Date.now() + d * 24 * 60 * 60 * 1000);

  const events = await EventModel.create([
    {
      title: 'Midnight Synth Live',
      description: 'A night of analog synthesizers and neon.',
      venue: 'The Foundry',
      startsAt: daysFromNow(7),
      capacity: 100,
      price: 25,
      status: 'published',
      organizer: organizer.id,
    },
    {
      title: 'Indie Dev Meetup',
      description: 'Lightning talks from local game developers.',
      venue: 'Loft 4B',
      startsAt: daysFromNow(14),
      capacity: 40,
      price: 0,
      status: 'published',
      organizer: organizer.id,
    },
    {
      title: 'Rooftop Jazz Evening',
      description: 'Live quartet, small crowd, big city view.',
      venue: 'Skyline Terrace',
      startsAt: daysFromNow(3),
      capacity: 30,
      price: 40,
      status: 'published',
      organizer: organizer.id,
    },
    {
      title: 'Winter Art Fair (draft)',
      description: 'Not published yet — organizers can still edit this.',
      venue: 'Hall C',
      startsAt: daysFromNow(30),
      capacity: 200,
      price: 10,
      status: 'draft',
      organizer: organizer.id,
    },
  ]);

  // Deterministic bookings: attendees book the first three events; some are
  // already checked in so the analytics and check-in rate have real numbers.
  const plan: { event: number; attendee: number; qty: number; checkedIn: boolean }[] = [
    { event: 0, attendee: 0, qty: 2, checkedIn: true },
    { event: 0, attendee: 1, qty: 1, checkedIn: false },
    { event: 0, attendee: 2, qty: 3, checkedIn: true },
    { event: 1, attendee: 0, qty: 1, checkedIn: false },
    { event: 1, attendee: 3, qty: 1, checkedIn: true },
    { event: 2, attendee: 1, qty: 2, checkedIn: false },
    { event: 2, attendee: 2, qty: 1, checkedIn: true },
  ];

  const soldPerEvent = new Map<number, number>();
  for (const p of plan) {
    await Booking.create({
      event: events[p.event].id,
      attendee: attendees[p.attendee].id,
      ticketCode: generateTicketCode(),
      quantity: p.qty,
      status: p.checkedIn ? 'checked_in' : 'confirmed',
      checkedInAt: p.checkedIn ? new Date() : null,
    });
    soldPerEvent.set(p.event, (soldPerEvent.get(p.event) ?? 0) + p.qty);
  }

  // Keep each event's ticketsSold counter consistent with its bookings.
  for (const [index, sold] of soldPerEvent) {
    await EventModel.updateOne({ _id: events[index].id }, { ticketsSold: sold });
  }

  console.log('\n[seed] done. Demo accounts (password: "password"):');
  console.log('  admin@events.test      (admin)');
  console.log('  organizer@events.test  (organizer)');
  console.log('  attendee@events.test   (attendee)');
  console.log(`\n[seed] created ${events.length} events and ${plan.length} bookings.`);
  void admin;

  await disconnectDatabase();
}

seed().catch((error) => {
  console.error('[seed] failed:', error);
  process.exit(1);
});
