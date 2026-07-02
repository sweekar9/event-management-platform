import type { Request, Response } from 'express';
import * as bookings from '../services/booking.service.js';

export async function createBooking(req: Request, res: Response): Promise<void> {
  const booking = await bookings.createBooking(req.user!.id, req.body);
  res.status(201).json({ booking });
}

export async function myBookings(req: Request, res: Response): Promise<void> {
  res.json({ bookings: await bookings.listAttendeeBookings(req.user!.id) });
}

export async function getBooking(req: Request, res: Response): Promise<void> {
  res.json({ booking: await bookings.getBookingForUser(req.params.id, req.user!.id) });
}

export async function checkIn(req: Request, res: Response): Promise<void> {
  const result = await bookings.checkInByCode(req.body.ticketCode, req.user!);
  res.json({ result });
}

export async function eventAttendees(req: Request, res: Response): Promise<void> {
  res.json({ attendees: await bookings.listEventAttendees(req.params.id, req.user!) });
}
