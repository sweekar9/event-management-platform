import type { Request, Response } from 'express';
import { registerUser, loginUser } from '../services/auth.service.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

export async function register(req: Request, res: Response): Promise<void> {
  const { user, token } = await registerUser(req.body);
  res.status(201).json({ user, token });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { user, token } = await loginUser(req.body);
  res.json({ user, token });
}

export async function me(req: Request, res: Response): Promise<void> {
  const user = await User.findById(req.user!.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  res.json({ user });
}
