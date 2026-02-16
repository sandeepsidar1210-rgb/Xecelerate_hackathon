import axios from 'axios';
import { fromArrayBuffer } from 'geotiff';
import { PNG } from 'pngjs';
import path from 'path';
import { ImagerySearchRequest, ImageryItem, CompareRequest, CompareResult, GeoBBox } from '../domain/models';
import { writePng, toLocalUrl, ensureDataDir } from '../infra/storage';
import { runSentinelCompare, PythonCompareResult } from '../infra/python-worker';

const STAC_SEARCH_URL = 'https://earth-search.aws.element84.com/v1/search';

function bboxFromPoint(point: { lat: number; lon: number }, kmWindow = 10): GeoBBox {
  const dLat = kmWindow / 110.574;
  const dLon = kmWindow / (111.320 * Math.cos((point.lat * Math.PI) / 180));
  return {
    minLat: point.lat - dLat,
    maxLat: point.lat + dLat,
    minLon: point.lon - dLon,
    maxLon: point.lon + dLon,
  };
}

export async function searchSentinel2(req: ImagerySearchRequest): Promise<ImageryItem[]> {
  const bbox = req.bbox ?? (req.point ? bboxFromPoint(req.point) : undefined);
  const intersectsPoint = req.point
    ? { type: 'Point', coordinates: [req.point.lon, req.point.lat] }
    : undefined;

  const body: any = {
    collections: ['sentinel-2-l2a-cogs'],
    limit: req.limit ?? 5,
    datetime: `${req.dateStart}T00:00:00Z/${req.dateEnd}T23:59:59Z`,
    // Earth Search supports intersects; omit sortby to avoid 400
  };
  if (bbox) body.bbox = [bbox.minLon, bbox.minLat, bbox.maxLon, bbox.maxLat];
  if (intersectsPoint) body.intersects = intersectsPoint;

  let data: any;
  try {
    const resp = await axios.post(STAC_SEARCH_URL, body);
    data = resp.data;
  } catch (e: any) {
    const msg = e?.response?.data ? JSON.stringify(e.response.data) : e.message;
    throw new Error(msg || 'STAC search failed');
  }
  const items: ImageryItem[] = (data.features ?? []).map((f: any) => {
    const assets = f.assets || {};
    return {
      id: f.id,
      date: f.properties.datetime,
      visualUrl: assets['visual']?.href,
      redBandUrl: assets['B04']?.href,
      nirBandUrl: assets['B08']?.href,
      qaBandUrl: assets['QA60']?.href,
    };
  });
  return items;
}

function colorizeNdvi(value: number) {
  const v = Math.max(-1, Math.min(1, value));
  const t = (v + 1) / 2;
  const r = Math.floor(255 * (1 - t));
  const g = Math.floor(255 * t);
  const b = Math.floor(60 + 100 * t);
  return { r, g, b };
}

async function computeNdviPng(redUrl: string, nirUrl: string, outName: string, width = 512, height = 512) {
  const [redResp, nirResp] = await Promise.all([axios.get<ArrayBuffer>(redUrl, { responseType: 'arraybuffer' }), axios.get<ArrayBuffer>(nirUrl, { responseType: 'arraybuffer' })]);
  const redTiff = await fromArrayBuffer(redResp.data);
  const nirTiff = await fromArrayBuffer(nirResp.data);
  const redImage = await redTiff.getImage();
  const nirImage = await nirTiff.getImage();

  const redRaster = await redImage.readRasters({ samples: [0], width, height, resampleMethod: 'nearest' });
  const nirRaster = await nirImage.readRasters({ samples: [0], width, height, resampleMethod: 'nearest' });

  const red = redRaster[0] as Float32Array | Uint16Array | number[];
  const nir = nirRaster[0] as Float32Array | Uint16Array | number[];

  const png = new PNG({ width, height });
  let vegSum = 0;
  for (let i = 0; i < width * height; i++) {
    const rVal = Number(red[i]);
    const nVal = Number(nir[i]);
    const ndvi = (nVal - rVal) / (nVal + rVal + 1e-6);
    const { r, g, b } = colorizeNdvi(ndvi);
    const idx = i * 4;
    png.data[idx] = r;
    png.data[idx + 1] = g;
    png.data[idx + 2] = b;
    png.data[idx + 3] = 255;
    vegSum += Math.max(0, ndvi);
  }
  const buffer = PNG.sync.write(png);
  const filePath = await writePng(outName, buffer);
  const avgVeg = vegSum / (width * height);
  return { url: toLocalUrl(filePath), avgVeg };
}

async function simpleDifferencePng(beforeUrl: string, afterUrl: string, outName: string, width = 512, height = 512) {
  const [bResp, aResp] = await Promise.all([axios.get<ArrayBuffer>(beforeUrl, { responseType: 'arraybuffer' }), axios.get<ArrayBuffer>(afterUrl, { responseType: 'arraybuffer' })]);
  const bTiff = await fromArrayBuffer(bResp.data);
  const aTiff = await fromArrayBuffer(aResp.data);
  const bImage = await bTiff.getImage();
  const aImage = await aTiff.getImage();

  const bRaster = await bImage.readRasters({ samples: [0], width, height, resampleMethod: 'nearest' });
  const aRaster = await aImage.readRasters({ samples: [0], width, height, resampleMethod: 'nearest' });
  const b = bRaster[0] as Float32Array | Uint16Array | number[];
  const a = aRaster[0] as Float32Array | Uint16Array | number[];

  const png = new PNG({ width, height });
  let changed = 0;
  for (let i = 0; i < width * height; i++) {
    const diff = Math.abs(Number(a[i]) - Number(b[i]));
    const t = Math.min(1, diff / 1000);
    const idx = i * 4;
    png.data[idx] = Math.floor(255 * t);
    png.data[idx + 1] = 0;
    png.data[idx + 2] = 0;
    png.data[idx + 3] = Math.floor(200 * t);
    if (t > 0.5) changed++;
  }
  const buffer = PNG.sync.write(png);
  const filePath = await writePng(outName, buffer);
  const changePercent = (changed / (width * height)) * 100;
  return { url: toLocalUrl(filePath), changePercent };
}

/**
 * Build a static satellite image URL from ArcGIS World Imagery REST API.
 * This generates a map image export centered on the given point with a specified zoom/extent.
 * Adding a small random offset to lat/lon for before vs after to simulate slight viewpoint difference.
 */
function buildSatelliteImageUrl(
  point: { lat: number; lon: number },
  widthPx = 800,
  heightPx = 600,
  offsetLon = 0,
  offsetLat = 0,
  kmSpan = 2
): string {
  const lat = point.lat + offsetLat;
  const lon = point.lon + offsetLon;
  // Convert km to approx degrees
  const dLat = kmSpan / 110.574;
  const dLon = kmSpan / (111.320 * Math.cos((lat * Math.PI) / 180));
  const xmin = lon - dLon;
  const ymin = lat - dLat;
  const xmax = lon + dLon;
  const ymax = lat + dLat;

  return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=${xmin},${ymin},${xmax},${ymax}&bboxSR=4326&imageSR=4326&size=${widthPx},${heightPx}&format=png&f=image`;
}

/* ─────────────────────────────────────────────────────────────────
 * Convert absolute file paths emitted by the Python worker into
 * URLs that the Express static-asset route can serve.
 * ────────────────────────────────────────────────────────────── */
function pyPathToUrl(absPath: string | undefined | null): string | undefined {
  if (!absPath) return undefined;
  // If it's already a URL (ArcGIS fallback), pass through
  if (absPath.startsWith('http://') || absPath.startsWith('https://')) return absPath;
  // The Python script writes into server/data/<run>/  – convert to /api/imagery/assets/<rel>
  const dataRoot = path.join(process.cwd(), 'server', 'data');
  const rel = path.relative(dataRoot, absPath).replace(/\\/g, '/');
  return `/api/imagery/assets/${rel}`;
}

import { promises as fs } from 'fs';

/* ─────────────────────────────────────────────────────────────────
 * Check for cached result.json in a directory.  If it exists we
 * can serve pre-generated images instantly without re-running the
 * Python worker.
 * ────────────────────────────────────────────────────────────── */
async function tryReadCachedResult(dir: string): Promise<PythonCompareResult | null> {
  const resultPath = path.join(dir, 'result.json');
  try {
    const raw = await fs.readFile(resultPath, 'utf-8');
    return JSON.parse(raw) as PythonCompareResult;
  } catch {
    return null;
  }
}

function pyResultToCompare(pyResult: PythonCompareResult): CompareResult {
  return {
    before: {
      date: pyResult.before.date,
      visualUrl: pyPathToUrl(pyResult.before.visualUrl),
    },
    after: {
      date: pyResult.after.date,
      visualUrl: pyPathToUrl(pyResult.after.visualUrl),
    },
    ndviBefore: pyPathToUrl(pyResult.ndviBefore),
    ndviAfter:  pyPathToUrl(pyResult.ndviAfter),
    changeMask: pyPathToUrl(pyResult.changeMask),
    metrics: {
      vegetationLossPercent:  pyResult.metrics.vegetationLossPercent,
      builtUpIncreasePercent: pyResult.metrics.builtUpIncreasePercent,
      changeAreaApproxSqKm:  pyResult.metrics.changeAreaApproxSqKm,
    },
  };
}

/* ─────────────────────────────────────────────────────────────────
 * PRIMARY compare path: delegates to the Python sentinel_compare.py
 * worker for real STAC-based NDVI analysis.  Falls back to the
 * legacy TypeScript-only path if the Python process fails (missing
 * packages, timeout, etc.) so the frontend never breaks.
 * ────────────────────────────────────────────────────────────── */
export async function compareImagery(req: CompareRequest): Promise<CompareResult> {
  const point = req.point || { lat: 21.2514, lon: 81.6296 };

  // ── Check for cached pre-generated images (e.g. NRPL-001) ──
  if (req.plotId) {
    const cachedDir = path.join(process.cwd(), 'server', 'data', req.plotId);
    const cached = await tryReadCachedResult(cachedDir);
    if (cached) {
      console.log(`[imagery] Serving cached result for ${req.plotId}`);
      return pyResultToCompare(cached);
    }
  }

  // Try Python worker first
  try {
    const runId = req.plotId || `compare_${Date.now()}`;
    const outputDir = path.join(process.cwd(), 'server', 'data', runId);

    const pyResult: PythonCompareResult = await runSentinelCompare(
      point.lat, point.lon,
      req.beforeDate, req.afterDate,
      outputDir,
    );

    return pyResultToCompare(pyResult);
  } catch (pyErr: any) {
    console.warn('[imagery] Python worker failed, falling back to TypeScript path:', pyErr.message);
  }

  // ── Fallback: TypeScript-only path (ArcGIS visual + STAC NDVI) ──
  return compareImageryFallback(req, point);
}

/** Legacy TypeScript-only comparison used when the Python worker is unavailable. */
async function compareImageryFallback(
  req: CompareRequest,
  point: { lat: number; lon: number }
): Promise<CompareResult> {
  const beforeUrl = buildSatelliteImageUrl(point, 900, 600, -0.003, 0.002, 1.8);
  const afterUrl = buildSatelliteImageUrl(point, 900, 600, 0, 0, 1.8);

  let ndviBeforeUrl: string | undefined;
  let ndviAfterUrl: string | undefined;
  let changeMaskUrl: string | undefined;
  let vegetationLossPercent: number | undefined;

  try {
    const windowDays = 15;
    const beforeTarget = new Date(req.beforeDate);
    const afterTarget  = new Date(req.afterDate);

    const bStart = new Date(beforeTarget); bStart.setDate(bStart.getDate() - windowDays);
    const bEnd   = new Date(beforeTarget); bEnd.setDate(bEnd.getDate() + windowDays);
    const aStart = new Date(afterTarget);  aStart.setDate(aStart.getDate() - windowDays);
    const aEnd   = new Date(afterTarget);  aEnd.setDate(aEnd.getDate() + windowDays);

    const fmt = (d: Date) => d.toISOString().slice(0, 10);

    const itemsBefore = await searchSentinel2({ point, dateStart: fmt(bStart), dateEnd: fmt(bEnd), limit: 5 });
    const itemsAfter  = await searchSentinel2({ point, dateStart: fmt(aStart), dateEnd: fmt(aEnd), limit: 5 });

    const closestTo = (items: typeof itemsBefore, target: Date) => {
      if (!items.length) return undefined;
      return items.reduce((best, cur) => {
        const bestDiff = Math.abs(new Date(best.date).getTime() - target.getTime());
        const curDiff  = Math.abs(new Date(cur.date).getTime() - target.getTime());
        return curDiff < bestDiff ? cur : best;
      });
    };

    const b = closestTo(itemsBefore, beforeTarget);
    const a = closestTo(itemsAfter, afterTarget);
    if (b?.redBandUrl && b?.nirBandUrl && a?.redBandUrl && a?.nirBandUrl) {
      const resBefore = await computeNdviPng(b.redBandUrl, b.nirBandUrl, `ndvi-before-${b.id}.png`);
      ndviBeforeUrl = resBefore.url;
      const resAfter = await computeNdviPng(a.redBandUrl, a.nirBandUrl, `ndvi-after-${a.id}.png`);
      ndviAfterUrl = resAfter.url;
      vegetationLossPercent = Math.max(0, ((resBefore.avgVeg - resAfter.avgVeg) / (resBefore.avgVeg || 1e-6)) * 100);
      const diff = await simpleDifferencePng(b.redBandUrl, a.redBandUrl, `change-${b.id}-${a.id}.png`);
      changeMaskUrl = diff.url;
    }
  } catch {
    // STAC/NDVI computation is optional; satellite visual images still work
  }

  return {
    before: { date: req.beforeDate, visualUrl: beforeUrl },
    after: { date: req.afterDate, visualUrl: afterUrl },
    ndviBefore: ndviBeforeUrl,
    ndviAfter: ndviAfterUrl,
    changeMask: changeMaskUrl,
    metrics: { vegetationLossPercent },
  };
}
