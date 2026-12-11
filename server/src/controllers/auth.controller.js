import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { signToken } from '../middleware/auth.js';
import { ApiError } from '../utils/ApiError.js';

const publicUser = (u) => ({ id: u.id, username: u.username, email: u.email, createdAt: u.createdAt });

export async function register(req, res) {
  const { username, email, password } = req.body;

  const existing = await prisma.user.findFirst({
    where: { OR: [{ username }, { email }] },
  });
  if (existing) {
    const errors = {};
    if (existing.username === username) errors.username = 'Username is already taken';
    if (existing.email === email) errors.email = 'Email is already registered';
    throw ApiError.conflict('Account already exists', errors);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { username, email, passwordHash } });

  res.status(201).json({ token: signToken(user.id), user: publicUser(user) });
}

export async function login(req, res) {
  const { identifier, password } = req.body;

  const user = await prisma.user.findFirst({
    where: { OR: [{ username: identifier }, { email: identifier.toLowerCase() }] },
  });

  // Same message for both cases so we don't reveal which accounts exist
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw ApiError.unauthorized('Invalid username/email or password');
  }

  res.json({ token: signToken(user.id), user: publicUser(user) });
}

export async function me(req, res) {
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!user) throw ApiError.unauthorized('User no longer exists');
  res.json({ user: publicUser(user) });
}
