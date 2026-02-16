import { readDb, writeDb } from '../infra/jsondb';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const SECRET = 'replace-with-env-secret';

export async function signup(email: string, password: string, role: string = 'user') {
  const db = await readDb();
  const existing = db.users.find(u => u.email === email);
  if (existing) throw new Error('Email already registered');
  const hash = bcrypt.hashSync(password, 10);
  const id = db.seq++;
  db.users.push({ id, email, passwordHash: hash, role });
  await writeDb(db);
  const token = jwt.sign({ sub: id, email, role }, SECRET, { expiresIn: '7d' });
  return { id, email, role, token };
}

export async function login(email: string, password: string) {
  const db = await readDb();
  const user = db.users.find(u => u.email === email);
  if (!user) throw new Error('Invalid credentials');
  const ok = bcrypt.compareSync(password, user.passwordHash);
  if (!ok) throw new Error('Invalid credentials');
  const token = jwt.sign({ sub: user.id, email: user.email, role: user.role }, SECRET, { expiresIn: '7d' });
  return { id: user.id, email: user.email, role: user.role, token };
}
