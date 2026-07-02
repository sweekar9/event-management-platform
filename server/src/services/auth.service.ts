import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { signToken } from '../utils/jwt.js';
import { ApiError } from '../utils/ApiError.js';
import type { RegisterInput, LoginInput } from '../validators/auth.validators.js';

const SALT_ROUNDS = 10;

export async function registerUser(input: RegisterInput) {
  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw new ApiError(409, 'An account with that email already exists');
  }
  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
    role: input.role,
  });
  const token = signToken({ sub: user.id, role: user.role });
  return { user, token };
}

export async function loginUser(input: LoginInput) {
  // passwordHash has select:false, so request it explicitly.
  const user = await User.findOne({ email: input.email }).select('+passwordHash');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }
  const ok = await bcrypt.compare(input.password, user.passwordHash);
  if (!ok) {
    throw new ApiError(401, 'Invalid email or password');
  }
  const token = signToken({ sub: user.id, role: user.role });
  return { user, token };
}
