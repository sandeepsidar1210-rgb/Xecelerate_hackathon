import { Router } from 'express';
import { z } from 'zod';
import { signup, login } from '../../services/auth.service';

export const router = Router();

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  role: z.string().optional(),
});

router.post('/signup', async (req, res) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  try {
    const result = await signup(parsed.data.email, parsed.data.password, parsed.data.role);
    res.json(result);
  } catch (e: any) {
    res.status(400).json({ error: e.message || 'Signup failed' });
  }
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

router.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  try {
    const result = await login(parsed.data.email, parsed.data.password);
    res.json(result);
  } catch (e: any) {
    res.status(401).json({ error: e.message || 'Login failed' });
  }
});

