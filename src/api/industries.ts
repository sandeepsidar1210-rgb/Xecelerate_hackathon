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

const BASE_URL = 'http://localhost:8080';

export async function fetchIndustries(): Promise<Industry[]> {
  const resp = await fetch(`${BASE_URL}/api/industry/all`);
  if (!resp.ok) throw new Error('Failed to fetch industries');
  const data = await resp.json();
  return data.items || [];
}

