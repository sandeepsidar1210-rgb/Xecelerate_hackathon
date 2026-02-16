import { Router } from 'express';
import { z } from 'zod';
import { searchSentinel2 } from '../../services/imagery.service';
import PDFDocument from 'pdfkit';
import type { ImageryItem } from '../../domain/models';

export const router = Router();

const reportSchema = z.object({
  point: z.object({ lat: z.number(), lon: z.number() }).optional(),
  bbox: z.object({
    minLat: z.number(),
    minLon: z.number(),
    maxLat: z.number(),
    maxLon: z.number(),
  }).optional(),
  dateStart: z.string(),
  dateEnd: z.string(),
});

router.post('/', async (req, res) => {
  const parsed = reportSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  try {
    let items: ImageryItem[];
    try {
      items = await searchSentinel2({ ...parsed.data, limit: 10 });
    } catch {
      items = [];
    }
    const count = items.length;
    res.json({
      summary: {
        scenesFound: count,
        dateRange: { start: parsed.data.dateStart, end: parsed.data.dateEnd },
      },
      items,
    });
  } catch (e: any) {
    res.status(500).json({ error: e.message || 'Report failed' });
  }
});

router.post('/csv', async (req, res) => {
  const parsed = reportSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  try {
    let items: ImageryItem[];
    try {
      items = await searchSentinel2({ ...parsed.data, limit: 10 });
    } catch {
      items = [];
    }
    const rows: string[] = [];
    rows.push('id,date,visualUrl');
    for (const it of items) {
      rows.push(`${it.id},${it.date},${it.visualUrl ?? ''}`.replace(/\n/g, ' '));
    }
    const csv = rows.join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="satellite_report.csv"');
    res.send(csv);
  } catch (e: any) {
    res.status(500).json({ error: e.message || 'CSV report failed' });
  }
});

router.post('/pdf', async (req, res) => {
  const parsed = reportSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  try {
    let items: ImageryItem[];
    try {
      items = await searchSentinel2({ ...parsed.data, limit: 10 });
    } catch {
      items = [];
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="satellite_report.pdf"');
    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(res);
    doc.fontSize(18).text('Satellite Imagery Summary Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Date Range: ${parsed.data.dateStart} → ${parsed.data.dateEnd}`);
    if (parsed.data.point) {
      doc.text(`Point: lat ${parsed.data.point.lat}, lon ${parsed.data.point.lon}`);
    }
    doc.text(`Scenes Found: ${items.length}`);
    doc.moveDown();
    doc.fontSize(14).text('Items:', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(11);
    items.slice(0, 10).forEach((it, idx) => {
      doc.text(`${idx + 1}. ${it.id} • ${new Date(it.date).toLocaleString()}${it.visualUrl ? ` • visual: ${it.visualUrl}` : ''}`);
    });
    doc.end();
  } catch (e: any) {
    res.status(500).json({ error: e.message || 'PDF report failed' });
  }
});
