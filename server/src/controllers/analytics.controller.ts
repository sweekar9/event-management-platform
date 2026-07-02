import type { Request, Response } from 'express';
import * as analytics from '../services/analytics.service.js';

export async function overview(req: Request, res: Response): Promise<void> {
  res.json(await analytics.organizerOverview(req.user!.id));
}

export async function eventStats(req: Request, res: Response): Promise<void> {
  res.json(await analytics.eventStats(req.params.id, req.user!));
}
