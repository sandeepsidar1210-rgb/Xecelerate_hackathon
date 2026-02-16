import { Router } from 'express';
import { ingestIndustriesFromCsv, listIndustries, getIndustries } from '../../services/industry.service';

export const router = Router();

router.post('/ingest', async (_req, res) => {
  const count = await ingestIndustriesFromCsv();
  res.json({ ingested: count });
});

router.get('/list', (_req, res) => {
  const items = listIndustries();
  res.json({ items });
});

router.get('/all', async (_req, res) => {
  const items = await getIndustries();
  res.json({ items });
});
