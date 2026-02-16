import { promises as fs } from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'server', 'data', 'db.json');

interface JsonDb {
  industries: any[];
  users: { id: number; email: string; passwordHash: string; role: string }[];
  seq: number;
}

async function ensure() {
  try {
    await fs.access(DB_PATH);
  } catch {
    const initial: JsonDb = { industries: [], users: [], seq: 1 };
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
  }
}

export async function readDb(): Promise<JsonDb> {
  await ensure();
  const content = await fs.readFile(DB_PATH, 'utf8');
  return JSON.parse(content);
}

export async function writeDb(db: JsonDb) {
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

