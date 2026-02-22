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
        name: 'Godawari Power & Ispat Ltd.',
        allottee: 'Godawari Power & Ispat Ltd.',
        approvedArea: 50000,
        detectedArea: 54689,
        violationType: 'Unauthorized Extension',
        severity: 'medium',
        lat: 21.4514,
        lon: 81.5296,
        ndviPrevious: 0.35,
        ndviCurrent: 0.22,
        ndbiPrevious: 0.15,
        ndbiCurrent: 0.38,
        approvedHeight: 25,
        detectedHeight: 28.5,
        zoningLimit: 30,
        lastSync: '12 Feb 2026 - 09:42 AM',
      },
      {
        id: 'NRPL-002',
        name: 'Sarda Energy & Minerals Ltd.',
        allottee: 'Sarda Energy & Minerals Ltd.',
        approvedArea: 35000,
        detectedArea: 36500,
        violationType: 'Minor Deviation',
        severity: 'low',
        lat: 21.3089,
        lon: 81.4853,
        ndviPrevious: 0.32,
        ndviCurrent: 0.25,
        ndbiPrevious: 0.18,
        ndbiCurrent: 0.28,
        approvedHeight: 20,
        detectedHeight: 21.2,
        zoningLimit: 25,
        lastSync: '12 Feb 2026 - 09:40 AM',
      },
      {
        id: 'NRPL-003',
        name: 'Hira Ferro Alloys Ltd.',
        allottee: 'Hira Ferro Alloys Ltd.',
        approvedArea: 28000,
        detectedArea: 28200,
        violationType: 'None',
        severity: 'none',
        lat: 21.3158,
        lon: 81.4750,
        ndviPrevious: 0.38,
        ndviCurrent: 0.32,
        ndbiPrevious: 0.12,
        ndbiCurrent: 0.15,
        approvedHeight: 18,
        detectedHeight: 17.5,
        zoningLimit: 22,
        lastSync: '12 Feb 2026 - 09:38 AM',
      },
      {
        id: 'NRPL-004',
        name: 'Topworth Steel & Power Pvt. Ltd.',
        allottee: 'Topworth Steel & Power Pvt. Ltd.',
        approvedArea: 42000,
        detectedArea: 48500,
        violationType: 'Encroachment + Vertical Expansion',
        severity: 'high',
        lat: 21.3200,
        lon: 81.4900,
        ndviPrevious: 0.28,
        ndviCurrent: 0.15,
        ndbiPrevious: 0.22,
        ndbiCurrent: 0.52,
        approvedHeight: 22,
        detectedHeight: 28.0,
        zoningLimit: 25,
        lastSync: '12 Feb 2026 - 09:36 AM',
      },
      {
        id: 'NRPL-005',
        name: 'Shri Bajrang Power & Ispat Ltd.',
        allottee: 'Shri Bajrang Power & Ispat Ltd.',
        approvedArea: 30000,
        detectedArea: 30500,
        violationType: 'None',
        severity: 'none',
        lat: 21.2144,
        lon: 81.4254,
        ndviPrevious: 0.40,
        ndviCurrent: 0.35,
        ndbiPrevious: 0.08,
        ndbiCurrent: 0.12,
        approvedHeight: 18,
        detectedHeight: 17.8,
        zoningLimit: 22,
        lastSync: '12 Feb 2026 - 09:35 AM',
      },
      {
        id: 'NRPL-006',
        name: 'Neco Jayaswal Ltd.',
        allottee: 'Neco Jayaswal Ltd.',
        approvedArea: 25000,
        detectedArea: 25000,
        violationType: 'None',
        severity: 'none',
        lat: 21.4600,
        lon: 81.5400,
        ndviPrevious: 0.42,
        ndviCurrent: 0.38,
        ndbiPrevious: 0.05,
        ndbiCurrent: 0.08,
        approvedHeight: 15,
        detectedHeight: 14.5,
        zoningLimit: 18,
        lastSync: '12 Feb 2026 - 09:34 AM',
      },
      {
        id: 'NRPL-007',
        name: 'Bharat Aluminium Co. Ltd. (BALCO)',
        allottee: 'Bharat Aluminium Co. Ltd. - Vedanta',
        approvedArea: 120000,
        detectedArea: 135000,
        violationType: 'Horizontal + Vertical Expansion',
        severity: 'high',
        lat: 22.3595,
        lon: 82.7501,
        ndviPrevious: 0.25,
        ndviCurrent: 0.12,
        ndbiPrevious: 0.28,
        ndbiCurrent: 0.58,
        approvedHeight: 30,
        detectedHeight: 35.5,
        zoningLimit: 35,
        lastSync: '12 Feb 2026 - 09:32 AM',
      },
      {
        id: 'NRPL-008',
        name: 'Vandana Vidyut Ltd.',
        allottee: 'Vandana Vidyut Ltd.',
        approvedArea: 38000,
        detectedArea: 40200,
        violationType: 'Minor Deviation',
        severity: 'medium',
        lat: 21.4450,
        lon: 81.5200,
        ndviPrevious: 0.35,
        ndviCurrent: 0.28,
        ndbiPrevious: 0.15,
        ndbiCurrent: 0.25,
        approvedHeight: 20,
        detectedHeight: 22.0,
        zoningLimit: 25,
        lastSync: '12 Feb 2026 - 09:30 AM',
      },
      {
        id: 'NRPL-009',
        name: 'ACC Cement Ltd.',
        allottee: 'ACC Ltd. (Adani Group)',
        approvedArea: 85000,
        detectedArea: 85500,
        violationType: 'None',
        severity: 'none',
        lat: 21.2000,
        lon: 81.3500,
        ndviPrevious: 0.30,
        ndviCurrent: 0.25,
        ndbiPrevious: 0.20,
        ndbiCurrent: 0.22,
        approvedHeight: 35,
        detectedHeight: 34.5,
        zoningLimit: 40,
        lastSync: '12 Feb 2026 - 09:28 AM',
      },
      {
        id: 'NRPL-010',
        name: 'Jindal Steel & Power Ltd.',
        allottee: 'Jindal Steel & Power Ltd.',
        approvedArea: 150000,
        detectedArea: 158000,
        violationType: 'Minor Deviation',
        severity: 'low',
        lat: 21.8974,
        lon: 83.3950,
        ndviPrevious: 0.22,
        ndviCurrent: 0.15,
        ndbiPrevious: 0.32,
        ndbiCurrent: 0.42,
        approvedHeight: 40,
        detectedHeight: 42.5,
        zoningLimit: 45,
        lastSync: '12 Feb 2026 - 09:26 AM',
      }
    ];
    (global as any)._industries_cache = sample;
    return sample;
  }
  (global as any)._industries_cache = items;
  return items;
}
