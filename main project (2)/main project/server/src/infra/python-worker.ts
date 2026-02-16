/**
 * python-worker.ts
 * ================
 * Spawns the Python sentinel_compare.py script as a child process,
 * captures its JSON stdout, and returns the parsed result.
 *
 * The worker is fully async and non-blocking — Express keeps
 * serving other requests while the Python process runs.
 */

import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';

export interface PythonCompareResult {
  before: { date: string; visualUrl?: string };
  after:  { date: string; visualUrl?: string };
  ndviBefore?: string;
  ndviAfter?:  string;
  changeMask?: string;
  metrics: {
    vegetationLossPercent?: number;
    builtUpIncreasePercent?: number;
    changeAreaApproxSqKm?: number;
    significantChangePercent?: number;
    avgNdviBefore?: number;
    avgNdviAfter?: number;
    totalPixels?: number;
    beforeCloud?: number;
    afterCloud?: number;
    warning?: string;
    error?: string;
  };
}

// Find Python executable - try venv first, then system
function findPython(): string {
  const venvPython = path.join(process.cwd(), '.venv', 'Scripts', 'python.exe');
  try {
    fs.accessSync(venvPython);
    return venvPython;
  } catch {
    // Fall back to system python
    return process.platform === 'win32' ? 'python' : 'python3';
  }
}

// Resolve script path relative to project root (works in dev via ts-node AND compiled dist/)
function findScript(): string {
  // When run with ts-node: __dirname = server/src/infra  →  server/scripts/
  const fromSrc = path.resolve(__dirname, '..', '..', 'scripts', 'sentinel_compare.py');
  if (fs.existsSync(fromSrc)) return fromSrc;
  // When run from dist/: __dirname = server/dist/infra  →  server/scripts/
  const fromDist = path.resolve(__dirname, '..', '..', 'scripts', 'sentinel_compare.py');
  if (fs.existsSync(fromDist)) return fromDist;
  // Fallback: relative to cwd (project root)
  return path.join(process.cwd(), 'server', 'scripts', 'sentinel_compare.py');
}

const TIMEOUT_MS = 180_000; // 3 minutes max (STAC fetch can be slow)

export function runSentinelCompare(
  lat: number,
  lon: number,
  beforeDate: string,
  afterDate: string,
  outputDir: string,
): Promise<PythonCompareResult> {
  return new Promise((resolve, reject) => {
    const python = findPython();
    const scriptPath = findScript();
    const args = [scriptPath, String(lat), String(lon), beforeDate, afterDate, outputDir];

    const child = spawn(python, args, {
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: TIMEOUT_MS,
    });

    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (chunk: Buffer) => { stdout += chunk.toString(); });
    child.stderr.on('data', (chunk: Buffer) => { stderr += chunk.toString(); });

    child.on('error', (err) => {
      reject(new Error(`Failed to spawn Python worker: ${err.message}`));
    });

    child.on('close', (code) => {
      if (code !== 0) {
        return reject(new Error(`Python worker exited with code ${code}.\nstderr: ${stderr}\nstdout: ${stdout}`));
      }
      try {
        // Parse last line of stdout as JSON (Python may print warnings before)
        const lines = stdout.trim().split('\n');
        const jsonLine = lines[lines.length - 1];
        const result: PythonCompareResult = JSON.parse(jsonLine);
        resolve(result);
      } catch (e: any) {
        reject(new Error(`Failed to parse Python output: ${e.message}\nstdout: ${stdout}\nstderr: ${stderr}`));
      }
    });
  });
}
