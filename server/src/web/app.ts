import express, { Request, Response } from 'express';
import cors from 'cors';
import { router as imageryRouter } from './routes/imagery.routes';
import { router as reportRouter } from './routes/report.routes';
import { router as industryRouter } from './routes/industry.routes';
import { router as authRouter } from './routes/auth.routes';
import { router as uploadRouter } from './routes/upload.routes';
import { router as actionsRouter } from './routes/actions.routes';
import { getIndustries, syncIndustriesFromOfficialApi } from '../services/industry.service';

const app = express();

app.use(cors({ origin: true }));
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'monitoring-backend' });
});

app.use('/api/imagery', imageryRouter);
app.use('/api/report', reportRouter);
app.use('/api/industry', industryRouter);
app.use('/api/auth', authRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/actions', actionsRouter);

getIndustries().catch(() => {});

if (process.env.CSIDC_OFFICIAL_API_URL && process.env.CSIDC_AUTO_SYNC === 'true') {
  syncIndustriesFromOfficialApi().catch(() => {});
}

export default app;
