export interface GeoPoint {
  lat: number;
  lon: number;
}

export interface GeoBBox {
  minLat: number;
  minLon: number;
  maxLat: number;
  maxLon: number;
}

export interface ImagerySearchRequest {
  bbox?: GeoBBox;
  point?: GeoPoint;
  dateStart: string;
  dateEnd: string;
  limit?: number;
}

export interface ImageryItem {
  id: string;
  date: string;
  visualUrl?: string;
  redBandUrl?: string;
  nirBandUrl?: string;
  qaBandUrl?: string;
}

export interface CompareRequest {
  bbox?: GeoBBox;
  point?: GeoPoint;
  beforeDate: string;
  afterDate: string;
  plotId?: string;
}

export interface CompareResult {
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

