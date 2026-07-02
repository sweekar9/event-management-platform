import type { Request, Response } from 'express';
import * as events from '../services/event.service.js';

export async function listEvents(_req: Request, res: Response): Promise<void> {
  res.json({ events: await events.listPublishedEvents() });
}

export async function getEvent(req: Request, res: Response): Promise<void> {
  res.json({ event: await events.getEventById(req.params.id) });
}

export async function myEvents(req: Request, res: Response): Promise<void> {
  res.json({ events: await events.listOrganizerEvents(req.user!.id) });
}

export async function createEvent(req: Request, res: Response): Promise<void> {
  const event = await events.createEvent(req.user!.id, req.body);
  res.status(201).json({ event });
}

export async function updateEvent(req: Request, res: Response): Promise<void> {
  const event = await events.updateEvent(req.params.id, req.user!, req.body);
  res.json({ event });
}
