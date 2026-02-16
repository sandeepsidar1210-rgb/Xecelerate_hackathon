import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { ingestIndustriesFromCsv } from '../../services/industry.service';

export const router = Router();

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req: any, _file: any, cb: any) => {
      cb(null, path.join(process.cwd(), 'server', 'data'));
    },
    filename: (_req: any, file: any, cb: any) => {
      cb(null, 'industries.csv');
    },
  }),
});

router.post('/industries', upload.single('file'), async (_req, res) => {
  const count = await ingestIndustriesFromCsv();
  res.json({ ingested: count });
});
