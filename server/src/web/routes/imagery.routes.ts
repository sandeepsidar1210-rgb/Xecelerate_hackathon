import { Router } from 'express';
import { z } from 'zod';
import { searchSentinel2, compareImagery } from '../../services/imagery.service';
import path from 'path';
import { promises as fs } from 'fs';

export const router = Router();

const searchSchema = z.object({
  bbox: z.object({
    minLat: z.number(),
    minLon: z.number(),
    maxLat: z.number(),
    maxLon: z.number(),
  }).optional(),
  point: z.object({
    lat: z.number(),
    lon: z.number(),
  }).optional(),
  dateStart: z.string(),
  dateEnd: z.string(),
  limit: z.number().optional(),
});

router.post('/search', async (req, res) => {
  const parsed = searchSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  try {
    const items = await searchSentinel2(parsed.data);
    res.json({ items });
  } catch (e: any) {
    res.status(500).json({ error: e.message || 'Search failed' });
  }
});

const compareSchema = z.object({
  bbox: searchSchema.shape.bbox.optional(),
  point: searchSchema.shape.point.optional(),
  beforeDate: z.string(),
  afterDate: z.string(),
  plotId: z.string().optional(),
});

router.post('/compare', async (req, res) => {
  const parsed = compareSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  try {
    const result = await compareImagery(parsed.data);
    res.json(result);
  } catch (e: any) {
    res.status(500).json({ error: e.message || 'Compare failed' });
  }
});

router.get('/assets/:folder/:name', async (req, res) => {
  const rel = path.join(req.params.folder, req.params.name);
  const filePath = path.join(process.cwd(), 'server', 'data', rel);
  try {
    await fs.access(filePath);
    res.sendFile(filePath);
  } catch {
    res.status(404).send('Not found');
  }
});

