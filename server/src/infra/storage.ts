import { promises as fs } from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'server', 'data');

export async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export function resolveAssetPath(name: string) {
  return path.join(DATA_DIR, name);
}

export async function writePng(name: string, buffer: Buffer) {
  await ensureDataDir();
  const filePath = resolveAssetPath(name);
  await fs.writeFile(filePath, buffer);
  return filePath;
}

export function toLocalUrl(filePath: string) {
  const rel = path.relative(path.join(process.cwd(), 'server'), filePath).replace(/\\/g, '/');
  return `/api/imagery/assets/${rel}`;
}

