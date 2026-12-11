import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../db/index.js';
import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

const toUser = (row) => ({ id: row.id, username: row.username, email: row.email });

const signToken = (userId) =>
  jwt.sign({ sub: userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

export const register = async ({ username, email, password }) => {
  const taken = db
    .prepare('SELECT username, email FROM users WHERE username = ? OR email = ?')
    .get(username, email);
  if (taken) {
    const field = taken.username.toLowerCase() === username.toLowerCase() ? 'Username' : 'Email';
    throw new HttpError(409, `${field} is already registered`);
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const info = db
    .prepare('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)')
    .run(username, email, passwordHash);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  return { token: signToken(user.id), user: toUser(user) };
};

export const login = async ({ identifier, password }) => {
  const user = db
    .prepare('SELECT * FROM users WHERE username = ? OR email = ?')
    .get(identifier, identifier);
  const valid = user && (await bcrypt.compare(password, user.password_hash));
  if (!valid) throw new HttpError(401, 'Incorrect username/email or password');
  return { token: signToken(user.id), user: toUser(user) };
};

export const getProfile = (userId) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!user) throw new HttpError(404, 'User not found');
  return toUser(user);
};
