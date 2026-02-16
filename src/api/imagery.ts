export interface GeoPoint {
  lat: number;
  lon: number;
}

export interface CompareResponse {
  before: { date: string; visualUrl?: string };
  after: { date: string; visualUrl?: string };
  ndviBefore?: string;
  ndviAfter?: string;
  changeMask?: string;
  metrics: {
    vegetationLossPercent?: number;
    builtUpIncreasePercent?: number;
    changeAreaApproxSqKm?: number;
  };
}

const BASE_URL = 'http://localhost:8080';

export async function compareImagery(point: GeoPoint, beforeDate: string, afterDate: string, plotId?: string): Promise<CompareResponse> {
  const resp = await fetch(`${BASE_URL}/api/imagery/compare`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ point, beforeDate, afterDate, plotId }),
  });
  if (!resp.ok) throw new Error(`Compare failed: ${resp.status}`);
  return resp.json();
}

