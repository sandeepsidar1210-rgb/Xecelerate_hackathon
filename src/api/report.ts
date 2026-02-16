export interface ReportParams {
  point?: { lat: number; lon: number };
  bbox?: { minLat: number; minLon: number; maxLat: number; maxLon: number };
  dateStart: string;
  dateEnd: string;
}

const BASE_URL = 'http://localhost:8080';

export async function downloadReport(format: 'pdf' | 'csv', params: ReportParams) {
  const endpoint = `${BASE_URL}/api/report/${format}`;
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!resp.ok) throw new Error(`Report ${format} failed`);
  const blob = await resp.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `satellite_report.${format}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

