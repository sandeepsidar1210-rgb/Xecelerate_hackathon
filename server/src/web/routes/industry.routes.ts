import { Router } from 'express';
import {
  ingestIndustriesFromCsv,
  listIndustries,
  getIndustries,
  syncIndustriesFromOfficialApi,
  getOfficialApiStatus,
} from '../../services/industry.service';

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

router.post('/sync-official', async (_req, res) => {
  try {
    const ingested = await syncIndustriesFromOfficialApi();
    if (ingested === 0) {
      return res.status(400).json({
        ingested,
        message: 'No records ingested. Check CSIDC_OFFICIAL_API_URL, credentials, and payload mapping.',
        source: getOfficialApiStatus(),
      });
    }
    return res.json({ ingested, source: getOfficialApiStatus() });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.status(502).json({
      ingested: 0,
      message,
      source: getOfficialApiStatus(),
    });
  }
});

router.get('/source-status', (_req, res) => {
  res.json(getOfficialApiStatus());
});
