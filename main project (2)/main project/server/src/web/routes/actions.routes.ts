import { Router } from 'express';
import { z } from 'zod';
import PDFDocument from 'pdfkit';
import { writeDb, readDb } from '../../infra/jsondb';
import { ensureDataDir, resolveAssetPath } from '../../infra/storage';
import path from 'path';
import fs from 'fs';

export const router = Router();

const idSchema = z.object({
  industryId: z.string(),
});

router.post('/legal-notice', async (req, res) => {
  const parsed = idSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  try {
    await ensureDataDir();
    const db = await readDb();
    const industry = (db.industries || []).find((i: any) => i.id === parsed.data.industryId);
    const fileName = `legal_notice_${parsed.data.industryId}.pdf`;
    const filePath = resolveAssetPath(fileName);
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);
    doc.fontSize(18).text('CSIDC Legal Notice', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Industry ID: ${parsed.data.industryId}`);
    if (industry) {
      doc.text(`Name: ${industry.name}`);
      doc.text(`Allottee: ${industry.allottee}`);
      doc.text(`Violation: ${industry.violationType} (${industry.severity})`);
      doc.text(`Detected Height: ${industry.detectedHeight}m, Zoning Limit: ${industry.zoningLimit}m`);
      doc.moveDown();
    }
    doc.text('This notice is generated automatically based on AI-driven compliance analysis for unauthorized construction or expansion. Please respond within 7 days.');
    doc.end();
    await new Promise((resolve) => stream.on('finish', resolve));
    const url = `/api/imagery/assets/data/${fileName}`;
    res.json({ url });
  } catch (e: any) {
    res.status(500).json({ error: e.message || 'Failed to generate notice' });
  }
});

router.get('/legal-notice', async (req, res) => {
  const industryId = String(req.query.industryId || '');
  if (!industryId) return res.status(400).json({ error: 'industryId required' });
  try {
    await ensureDataDir();
    const db = await readDb();
    const industry = (db.industries || []).find((i: any) => i.id === industryId);
    const fileName = `legal_notice_${industryId}.pdf`;
    const filePath = resolveAssetPath(fileName);
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);
    doc.fontSize(18).text('CSIDC Legal Notice', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Industry ID: ${industryId}`);
    if (industry) {
      doc.text(`Name: ${industry.name}`);
      doc.text(`Allottee: ${industry.allottee}`);
      doc.text(`Violation: ${industry.violationType} (${industry.severity})`);
      doc.text(`Detected Height: ${industry.detectedHeight}m, Zoning Limit: ${industry.zoningLimit}m`);
      doc.moveDown();
    }
    doc.text('This notice is generated automatically based on AI-driven compliance analysis for unauthorized construction or expansion. Please respond within 7 days.');
    doc.end();
    await new Promise((resolve) => stream.on('finish', resolve));
    const url = `/api/imagery/assets/data/${fileName}`;
    res.json({ url });
  } catch (e: any) {
    res.status(500).json({ error: e.message || 'Failed to generate notice' });
  }
});

router.get('/escalate-legal', async (req, res) => {
  const industryId = String(req.query.industryId || '');
  if (!industryId) return res.status(400).json({ error: 'industryId required' });
  try {
    await ensureDataDir();
    const db = await readDb();
    const industry = (db.industries || []).find((i: any) => i.id === industryId);
    const fileName = `legal_escalation_${industryId}.pdf`;
    const filePath = resolveAssetPath(fileName);
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);
    doc.fontSize(18).text('CSIDC Legal Escalation Brief', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Industry ID: ${industryId}`);
    if (industry) {
      doc.text(`Name: ${industry.name}`);
      doc.text(`Allottee: ${industry.allottee}`);
      doc.text(`Risk Score: ${Math.round(((industry.ndviPrevious - industry.ndviCurrent) * 20) + ((industry.ndbiCurrent - industry.ndbiPrevious) * 20) + (((industry.detectedArea - industry.approvedArea) / Math.max(1, industry.approvedArea)) * 30) + (((industry.detectedHeight - industry.approvedHeight) / Math.max(1, industry.approvedHeight)) * 30))} / 100`);
      doc.moveDown();
    }
    doc.text('Recommendation: Proceed with legal escalation. Attach satellite imagery NDVI/NDBI evidence and LiDAR height verification.');
    doc.end();
    await new Promise((resolve) => stream.on('finish', resolve));
    const url = `/api/imagery/assets/data/${fileName}`;
    res.json({ url });
  } catch (e: any) {
    res.status(500).json({ error: e.message || 'Failed to escalate' });
  }
});

router.post('/schedule-inspection', async (req, res) => {
  const parsed = idSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const when = new Date(Date.now() + 3 * 24 * 3600 * 1000).toISOString();
  res.json({ scheduledAt: when });
});

router.post('/notify-allottee', async (req, res) => {
  const parsed = idSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  res.json({ notified: true });
});

router.post('/escalate-legal', async (req, res) => {
  const parsed = idSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  try {
    await ensureDataDir();
    const db = await readDb();
    const industry = (db.industries || []).find((i: any) => i.id === parsed.data.industryId);
    const fileName = `legal_escalation_${parsed.data.industryId}.pdf`;
    const filePath = resolveAssetPath(fileName);
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);
    doc.fontSize(18).text('CSIDC Legal Escalation Brief', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Industry ID: ${parsed.data.industryId}`);
    if (industry) {
      doc.text(`Name: ${industry.name}`);
      doc.text(`Allottee: ${industry.allottee}`);
      doc.text(`Risk Score: ${Math.round(((industry.ndviPrevious - industry.ndviCurrent) * 20) + ((industry.ndbiCurrent - industry.ndbiPrevious) * 20) + (((industry.detectedArea - industry.approvedArea) / Math.max(1, industry.approvedArea)) * 30) + (((industry.detectedHeight - industry.approvedHeight) / Math.max(1, industry.approvedHeight)) * 30))} / 100`);
      doc.moveDown();
    }
    doc.text('Recommendation: Proceed with legal escalation. Attach satellite imagery NDVI/NDBI evidence and LiDAR height verification.');
    doc.end();
    await new Promise((resolve) => stream.on('finish', resolve));
    const url = `/api/imagery/assets/data/${fileName}`;
    res.json({ url });
  } catch (e: any) {
    res.status(500).json({ error: e.message || 'Failed to escalate' });
  }
});
