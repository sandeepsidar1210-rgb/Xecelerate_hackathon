import { readDb, writeDb } from '../infra/jsondb';
import { promises as fs } from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';
import axios from 'axios';

export interface Industry {
  id: string;
  name: string;
  allottee: string;
  approvedArea: number;
  detectedArea: number;
  violationType: string;
  severity: 'high' | 'medium' | 'low' | 'none';
  lat: number;
  lon: number;
  ndviPrevious: number;
  ndviCurrent: number;
  ndbiPrevious: number;
  ndbiCurrent: number;
  approvedHeight: number;
  detectedHeight: number;
  zoningLimit: number;
  lastSync: string;
}

const OFFICIAL_API_URL = process.env.CSIDC_OFFICIAL_API_URL?.trim() ?? '';
const OFFICIAL_API_TOKEN = process.env.CSIDC_OFFICIAL_API_TOKEN?.trim() ?? '';
const OFFICIAL_API_KEY = process.env.CSIDC_OFFICIAL_API_KEY?.trim() ?? '';
const OFFICIAL_API_ITEMS_PATH = process.env.CSIDC_OFFICIAL_API_ITEMS_PATH?.trim() ?? '';
const OFFICIAL_API_TIMEOUT_MS = Number(process.env.CSIDC_OFFICIAL_API_TIMEOUT_MS ?? 15000);

function safeNumber(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function getNestedValue(source: unknown, dotPath: string): unknown {
  if (!source || !dotPath) return undefined;
  return dotPath.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, source);
}

function toSeverity(value: unknown): Industry['severity'] {
  const normalized = String(value ?? 'none').toLowerCase();
  if (normalized === 'high' || normalized === 'medium' || normalized === 'low' || normalized === 'none') {
    return normalized;
  }
  return 'none';
}

function toIndustryRecord(input: Record<string, unknown>, index: number): Industry {
  const now = new Date().toISOString();
  return {
    id: String(input.id ?? input.plotId ?? input.plot_id ?? input.industryId ?? input.industry_id ?? `CSIDC-${index + 1}`),
    name: String(input.name ?? input.industryName ?? input.industry_name ?? ''),
    allottee: String(input.allottee ?? input.allotteeName ?? input.allottee_name ?? input.ownerName ?? input.owner_name ?? ''),
    approvedArea: safeNumber(input.approvedArea ?? input.approved_area ?? input.sanctionedArea ?? input.sanctioned_area),
    detectedArea: safeNumber(input.detectedArea ?? input.detected_area ?? input.actualArea ?? input.actual_area),
    violationType: String(input.violationType ?? input.violation_type ?? input.deviationType ?? input.deviation_type ?? 'None'),
    severity: toSeverity(input.severity),
    lat: safeNumber(input.lat ?? input.latitude),
    lon: safeNumber(input.lon ?? input.lng ?? input.long ?? input.longitude),
    ndviPrevious: safeNumber(input.ndviPrevious ?? input.ndvi_previous),
    ndviCurrent: safeNumber(input.ndviCurrent ?? input.ndvi_current),
    ndbiPrevious: safeNumber(input.ndbiPrevious ?? input.ndbi_previous),
    ndbiCurrent: safeNumber(input.ndbiCurrent ?? input.ndbi_current),
    approvedHeight: safeNumber(input.approvedHeight ?? input.approved_height),
    detectedHeight: safeNumber(input.detectedHeight ?? input.detected_height),
    zoningLimit: safeNumber(input.zoningLimit ?? input.zoning_limit),
    lastSync: String(input.lastSync ?? input.last_sync ?? now),
  };
}

function extractItems(data: unknown): Record<string, unknown>[] {
  if (Array.isArray(data)) {
    return data.filter((item): item is Record<string, unknown> => !!item && typeof item === 'object');
  }

  if (data && typeof data === 'object') {
    const source = data as Record<string, unknown>;

    if (OFFICIAL_API_ITEMS_PATH) {
      const nested = getNestedValue(source, OFFICIAL_API_ITEMS_PATH);
      if (Array.isArray(nested)) {
        return nested.filter((item): item is Record<string, unknown> => !!item && typeof item === 'object');
      }
    }

    const candidates = ['items', 'data', 'results', 'records'];
    for (const key of candidates) {
      const value = source[key];
      if (Array.isArray(value)) {
        return value.filter((item): item is Record<string, unknown> => !!item && typeof item === 'object');
      }
    }
  }

  return [];
}

export function getOfficialApiStatus() {
  return {
    configured: Boolean(OFFICIAL_API_URL),
    url: OFFICIAL_API_URL || null,
    hasToken: Boolean(OFFICIAL_API_TOKEN),
    hasApiKey: Boolean(OFFICIAL_API_KEY),
    itemsPath: OFFICIAL_API_ITEMS_PATH || null,
  };
}

export async function syncIndustriesFromOfficialApi(): Promise<number> {
  if (!OFFICIAL_API_URL) {
    return 0;
  }

  const headers: Record<string, string> = {};
  if (OFFICIAL_API_TOKEN) {
    headers.Authorization = `Bearer ${OFFICIAL_API_TOKEN}`;
  }
  if (OFFICIAL_API_KEY) {
    headers['x-api-key'] = OFFICIAL_API_KEY;
  }

  const response = await axios.get(OFFICIAL_API_URL, {
    headers,
    timeout: OFFICIAL_API_TIMEOUT_MS,
  });

  const rawItems = extractItems(response.data);
  if (rawItems.length === 0) {
    return 0;
  }

  const mapped = rawItems.map((item, index) => toIndustryRecord(item, index));
  const db = await readDb();
  db.industries = mapped;
  await writeDb(db);
  (global as any)._industries_cache = mapped;
  return mapped.length;
}

export async function ingestIndustriesFromCsv() {
  const csvPath = path.join(process.cwd(), 'server', 'data', 'industries.csv');
  try {
    const content = await fs.readFile(csvPath, 'utf8');
    const rows = parse(content, { columns: true, skip_empty_lines: true });
    const db = await readDb();
    db.industries = rows.map((r: any) => ({
      id: String(r.id),
      name: String(r.name ?? ''),
      allottee: String(r.allottee ?? ''),
      approvedArea: Number(r.approvedArea ?? 0),
      detectedArea: Number(r.detectedArea ?? 0),
      violationType: String(r.violationType ?? ''),
      severity: String(r.severity ?? 'none'),
      lat: Number(r.lat ?? 0),
      lon: Number(r.lon ?? 0),
      ndviPrevious: Number(r.ndviPrevious ?? 0),
      ndviCurrent: Number(r.ndviCurrent ?? 0),
      ndbiPrevious: Number(r.ndbiPrevious ?? 0),
      ndbiCurrent: Number(r.ndbiCurrent ?? 0),
      approvedHeight: Number(r.approvedHeight ?? 0),
      detectedHeight: Number(r.detectedHeight ?? 0),
      zoningLimit: Number(r.zoningLimit ?? 0),
      lastSync: String(r.lastSync ?? ''),
    }));
    await writeDb(db);
    return rows.length;
  } catch {
    return 0;
  }
}

export function listIndustries(): Industry[] {
  return (global as any)._industries_cache ?? [];
}

export async function getIndustries(): Promise<Industry[]> {
  const db = await readDb();
  const items = (db.industries as Industry[]) || [];
  if (!items || items.length === 0) {
    const officialCount = await syncIndustriesFromOfficialApi().catch(() => 0);
    if (officialCount > 0) {
      const updatedDb = await readDb();
      const syncedItems = (updatedDb.industries as Industry[]) || [];
      (global as any)._industries_cache = syncedItems;
      return syncedItems;
    }

    const sample: Industry[] = [
      {
        id: 'NRPL-001',
        name: 'Bhilai Steel Manufacturing Ltd.',
        allottee: 'Bhilai Steel Manufacturing Ltd.',
        approvedArea: 25000,
        detectedArea: 28500,
        violationType: 'Unauthorized Extension',
        severity: 'medium',
        lat: 21.2514,
        lon: 81.6296,
        ndviPrevious: 0.42,
        ndviCurrent: 0.28,
        ndbiPrevious: -0.05,
        ndbiCurrent: 0.32,
        approvedHeight: 15,
        detectedHeight: 18.2,
        zoningLimit: 18,
        lastSync: '12 Feb 2026 - 09:42 AM',
      },
      {
        id: 'NRPL-002',
        name: 'Chhattisgarh Pharma Industries',
        allottee: 'Chhattisgarh Pharma Industries',
        approvedArea: 15000,
        detectedArea: 15800,
        violationType: 'Minor Deviation',
        severity: 'low',
        lat: 21.2379,
        lon: 81.6093,
        ndviPrevious: 0.48,
        ndviCurrent: 0.35,
        ndbiPrevious: 0.05,
        ndbiCurrent: 0.18,
        approvedHeight: 12,
        detectedHeight: 12.5,
        zoningLimit: 15,
        lastSync: '12 Feb 2026 - 09:40 AM',
      },
      {
        id: 'NRPL-003',
        name: 'TechCG Electronics Pvt. Ltd.',
        allottee: 'TechCG Electronics Pvt. Ltd.',
        approvedArea: 12000,
        detectedArea: 12100,
        violationType: 'None',
        severity: 'none',
        lat: 21.1458,
        lon: 81.7450,
        ndviPrevious: 0.65,
        ndviCurrent: 0.52,
        ndbiPrevious: -0.15,
        ndbiCurrent: -0.08,
        approvedHeight: 10,
        detectedHeight: 9.8,
        zoningLimit: 12,
        lastSync: '12 Feb 2026 - 09:38 AM',
      },
      {
        id: 'NRPL-004',
        name: 'Mahadev Textile Mills',
        allottee: 'Mahadev Textile Mills',
        approvedArea: 18000,
        detectedArea: 22400,
        violationType: 'Encroachment + Vertical Expansion',
        severity: 'high',
        lat: 21.1894,
        lon: 81.2849,
        ndviPrevious: 0.38,
        ndviCurrent: 0.24,
        ndbiPrevious: 0.10,
        ndbiCurrent: 0.48,
        approvedHeight: 12,
        detectedHeight: 17.5,
        zoningLimit: 15,
        lastSync: '12 Feb 2026 - 09:36 AM',
      },
      {
        id: 'NRPL-005',
        name: 'Agro Foods Processing Ltd.',
        allottee: 'Agro Foods Processing Ltd.',
        approvedArea: 10000,
        detectedArea: 10200,
        violationType: 'None',
        severity: 'none',
        lat: 21.2644,
        lon: 81.5454,
        ndviPrevious: 0.58,
        ndviCurrent: 0.42,
        ndbiPrevious: -0.10,
        ndbiCurrent: 0.02,
        approvedHeight: 10,
        detectedHeight: 10.1,
        zoningLimit: 12,
        lastSync: '12 Feb 2026 - 09:35 AM',
      },
      {
        id: 'NRPL-006',
        name: 'InfoTech Solutions Hub',
        allottee: 'InfoTech Solutions Hub',
        approvedArea: 8000,
        detectedArea: 8000,
        violationType: 'None',
        severity: 'none',
        lat: 21.1300,
        lon: 81.7600,
        ndviPrevious: 0.72,
        ndviCurrent: 0.58,
        ndbiPrevious: -0.20,
        ndbiCurrent: -0.12,
        approvedHeight: 8,
        detectedHeight: 7.8,
        zoningLimit: 10,
        lastSync: '12 Feb 2026 - 09:34 AM',
      },
      {
        id: 'NRPL-007',
        name: 'ChemTech Industries Pvt. Ltd.',
        allottee: 'ChemTech Industries Pvt. Ltd.',
        approvedArea: 22000,
        detectedArea: 27500,
        violationType: 'Horizontal + Vertical Expansion',
        severity: 'high',
        lat: 21.1780,
        lon: 81.5850,
        ndviPrevious: 0.32,
        ndviCurrent: 0.18,
        ndbiPrevious: 0.15,
        ndbiCurrent: 0.58,
        approvedHeight: 14,
        detectedHeight: 20.5,
        zoningLimit: 16,
        lastSync: '12 Feb 2026 - 09:32 AM',
      },
      {
        id: 'NRPL-008',
        name: 'AutoParts Manufacturing Co.',
        allottee: 'AutoParts Manufacturing Co.',
        approvedArea: 16000,
        detectedArea: 17200,
        violationType: 'Minor Deviation',
        severity: 'medium',
        lat: 21.1650,
        lon: 81.3100,
        ndviPrevious: 0.45,
        ndviCurrent: 0.31,
        ndbiPrevious: 0.08,
        ndbiCurrent: 0.25,
        approvedHeight: 12,
        detectedHeight: 13.5,
        zoningLimit: 15,
        lastSync: '12 Feb 2026 - 09:30 AM',
      },
      {
        id: 'NRPL-009',
        name: 'Green Energy Solutions',
        allottee: 'Green Energy Solutions',
        approvedArea: 20000,
        detectedArea: 20100,
        violationType: 'None',
        severity: 'none',
        lat: 21.2100,
        lon: 81.6800,
        ndviPrevious: 0.62,
        ndviCurrent: 0.48,
        ndbiPrevious: -0.12,
        ndbiCurrent: -0.02,
        approvedHeight: 14,
        detectedHeight: 13.8,
        zoningLimit: 16,
        lastSync: '12 Feb 2026 - 09:28 AM',
      },
      {
        id: 'NRPL-010',
        name: 'Precision Tools & Dies Ltd.',
        allottee: 'Precision Tools & Dies Ltd.',
        approvedArea: 14000,
        detectedArea: 14500,
        violationType: 'Minor Deviation',
        severity: 'low',
        lat: 21.1950,
        lon: 81.5200,
        ndviPrevious: 0.52,
        ndviCurrent: 0.38,
        ndbiPrevious: -0.02,
        ndbiCurrent: 0.12,
        approvedHeight: 11,
        detectedHeight: 11.4,
        zoningLimit: 14,
        lastSync: '12 Feb 2026 - 09:26 AM',
      }
    ];
    (global as any)._industries_cache = sample;
    return sample;
  }
  (global as any)._industries_cache = items;
  return items;
}
