import { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

/* ═══════════════════════════════════════════════════════
   Types
   ═══════════════════════════════════════════════════════ */

export interface PlotPoly {
  id: string;
  num: number | string;
  status: 'occupied' | 'vacant' | 'encroachment' | 'unauthorized' | 'green-belt';
  allottee: string;
  areaSqM: number;
  coords: [number, number][];
}

export interface Zone {
  id: string;
  name: string;
  district: string;
  cat: 'land-bank' | 'industrial-area' | 'old-industrial' | 'directorate';
  center: [number, number];
  boundary: [number, number][];
  plots: PlotPoly[];
  compliance: number;
}

export interface CSIDCMapViewProps {
  selectedAreaId?: string | null;
  onSelectArea?: (zoneId: string) => void;
  zones?: Zone[];
  style?: React.CSSProperties;
}

/* ═══════════════════════════════════════════════════════
   Helpers
   ═══════════════════════════════════════════════════════ */

/** Rotate [lat, lon] around a center by `a` radians */
const rot = (lat: number, lon: number, cLat: number, cLon: number, a: number): [number, number] => {
  const c = Math.cos(a), s = Math.sin(a);
  return [cLat + (lat - cLat) * c - (lon - cLon) * s, cLon + (lat - cLat) * s + (lon - cLon) * c];
};

const statusColor = (s: PlotPoly['status']) => {
  switch (s) {
    case 'occupied': return '#E53935';
    case 'vacant': return '#F48FB1';
    case 'encroachment': return '#B71C1C';
    case 'unauthorized': return '#FF8F00';
    case 'green-belt': return '#66BB6A';
  }
};

const categoryBorderColor = (c: Zone['cat']) => {
  switch (c) {
    case 'land-bank': return '#EC407A';
    case 'industrial-area': return '#EF5350';
    case 'old-industrial': return '#8D6E63';
    case 'directorate': return '#42A5F5';
  }
};

const categoryFillColor = (c: Zone['cat']) => {
  switch (c) {
    case 'land-bank': return '#F8BBD0';
    case 'industrial-area': return '#FFCDD2';
    case 'old-industrial': return '#D7CCC8';
    case 'directorate': return '#BBDEFB';
  }
};

/* ═══════════════════════════════════════════════════════
   Zone / Plot data generation
   ═══════════════════════════════════════════════════════ */

function makeZone(cfg: {
  id: string; name: string; district: string; cat: Zone['cat'];
  cLat: number; cLon: number;
  rows: number; cols: number;
  pw: number; ph: number; gap: number; angle: number;
  nPlots: number; occupiedPct: number; encroachPct: number;
  unauthPct: number; greenPct: number;
  companies: string[];
}): Zone {
  const {
    id, name, district, cat, cLat, cLon,
    rows, cols, pw, ph, gap, angle,
    nPlots, occupiedPct, encroachPct, unauthPct, greenPct, companies
  } = cfg;
  const rng = () => Math.random();
  const jit = () => (rng() - 0.5) * pw * 0.04;

  // Build ordered status array then shuffle
  const statuses: PlotPoly['status'][] = [];
  const add = (s: PlotPoly['status'], n: number) => { for (let i = 0; i < n; i++) statuses.push(s); };
  add('occupied', Math.round(nPlots * occupiedPct));
  add('encroachment', Math.round(nPlots * encroachPct));
  add('unauthorized', Math.round(nPlots * unauthPct));
  add('green-belt', Math.round(nPlots * greenPct));
  while (statuses.length < nPlots) statuses.push('vacant');
  for (let i = statuses.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [statuses[i], statuses[j]] = [statuses[j], statuses[i]];
  }

  const totalW = cols * pw + (cols - 1) * gap;
  const totalH = rows * ph + (rows - 1) * gap;
  const sLon = cLon - totalW / 2;
  const sLat = cLat + totalH / 2;

  const plots: PlotPoly[] = [];
  let idx = 0;
  for (let r = 0; r < rows && idx < nPlots; r++) {
    for (let c = 0; c < cols && idx < nPlots; c++) {
      const bLat = sLat - r * (ph + gap) - ph;
      const bLon = sLon + c * (pw + gap);
      const tLat = sLat - r * (ph + gap);
      const tLon = bLon + pw;

      // Slight irregularity in corners for realism
      const corners: [number, number][] = [
        rot(bLat + jit(), bLon + jit(), cLat, cLon, angle),
        rot(bLat + jit(), tLon + jit(), cLat, cLon, angle),
        rot(tLat + jit(), tLon + jit(), cLat, cLon, angle),
        rot(tLat + jit(), bLon + jit(), cLat, cLon, angle),
      ];

      const st = statuses[idx];
      plots.push({
        id: `${id}-P${idx + 1}`,
        num: idx + 1,
        status: st,
        allottee: st === 'vacant' || st === 'green-belt' ? '—' : companies[idx % companies.length],
        areaSqM: Math.round(pw * 111000 * ph * 111000 * (0.85 + rng() * 0.3)),
        coords: corners,
      });
      idx++;
    }
  }

  // Zone boundary — irregular polygon around the grid with margin
  const m = gap * 2.5;
  const bPts: [number, number][] = [
    rot(sLat - totalH - m, sLon - m, cLat, cLon, angle),
    rot(sLat - totalH - m, sLon + totalW * 0.4, cLat, cLon, angle),
    rot(sLat - totalH - m * 0.6, sLon + totalW * 0.7, cLat, cLon, angle),
    rot(sLat - totalH - m, sLon + totalW + m, cLat, cLon, angle),
    rot(sLat - totalH * 0.5, sLon + totalW + m * 1.3, cLat, cLon, angle),
    rot(sLat + m, sLon + totalW + m, cLat, cLon, angle),
    rot(sLat + m * 1.2, sLon + totalW * 0.6, cLat, cLon, angle),
    rot(sLat + m, sLon - m, cLat, cLon, angle),
    rot(sLat - totalH * 0.3, sLon - m * 1.2, cLat, cLon, angle),
  ];

  return {
    id, name, district, cat, center: [cLat, cLon],
    boundary: bPts, plots,
    compliance: Math.round(100 - encroachPct * 100 - unauthPct * 100 + (rng() - 0.5) * 6),
  };
}

export function generateAllZones(): Zone[] {
  return [
    makeZone({
      id: 'Z1', name: 'Urla Industrial Area', district: 'Raipur',
      cat: 'industrial-area',
      cLat: 21.2580, cLon: 81.4720, // Corrected: Urla is west of Raipur city
      rows: 5, cols: 8, pw: 0.0013, ph: 0.001, gap: 0.00035, angle: 0.04,
      nPlots: 38, occupiedPct: 0.58, encroachPct: 0.11, unauthPct: 0.05, greenPct: 0.08,
      companies: ['Bhilai Steel Manufacturing Ltd.', 'Chhattisgarh Pharma Industries', 'Raipur Metals Corp.', 'CG Power Systems', 'Mahalaxmi Steels']
    }),
    makeZone({
      id: 'Z2', name: 'Siltara Industrial Area', district: 'Raipur',
      cat: 'industrial-area',
      cLat: 21.2800, cLon: 81.5380, // Corrected: Siltara is north of Raipur
      rows: 4, cols: 6, pw: 0.0016, ph: 0.0013, gap: 0.0004, angle: -0.03,
      nPlots: 22, occupiedPct: 0.64, encroachPct: 0.09, unauthPct: 0.05, greenPct: 0.09,
      companies: ['Godawari Power & Ispat Ltd.', 'Sarda Energy & Minerals Ltd.', 'Neco Industries Ltd.', 'Vandana Vidyut Ltd.']
    }),
    makeZone({
      id: 'Z3', name: 'Naya Raipur SEZ', district: 'Raipur',
      cat: 'land-bank',
      cLat: 21.1650, cLon: 81.7800, // Corrected: Naya Raipur is southeast of old Raipur
      rows: 7, cols: 8, pw: 0.0020, ph: 0.0016, gap: 0.0005, angle: 0.015,
      nPlots: 52, occupiedPct: 0.48, encroachPct: 0.13, unauthPct: 0.06, greenPct: 0.15,
      companies: ['ChemTech Industries Pvt. Ltd.', 'Green Energy Solutions', 'NR Polymers Ltd.', 'Capital Infra Ltd.', 'Bio Research Labs', 'SolarTech CG']
    }),
    makeZone({
      id: 'Z4', name: 'Bhilai Industrial Growth Centre', district: 'Durg',
      cat: 'old-industrial',
      cLat: 21.1894, cLon: 81.2849,
      rows: 5, cols: 7, pw: 0.0014, ph: 0.0012, gap: 0.00035, angle: -0.05,
      nPlots: 33, occupiedPct: 0.7, encroachPct: 0.12, unauthPct: 0.06, greenPct: 0.03,
      companies: ['Mahadev Textile Mills', 'AutoParts Manufacturing Co.', 'Durg Heavy Industries', 'Steel Forge Ltd.', 'CG Alloys']
    }),
    makeZone({
      id: 'Z5', name: 'IT Park Naya Raipur', district: 'Raipur',
      cat: 'directorate',
      cLat: 21.1458, cLon: 81.7450,
      rows: 4, cols: 5, pw: 0.0014, ph: 0.0012, gap: 0.00035, angle: 0.01,
      nPlots: 18, occupiedPct: 0.72, encroachPct: 0.06, unauthPct: 0.0, greenPct: 0.11,
      companies: ['TechCG Electronics Pvt. Ltd.', 'InfoTech Solutions Hub', 'Digital CG', 'CloudTech Systems']
    }),
    makeZone({
      id: 'Z6', name: 'Borai Industrial Estate', district: 'Durg', // Renamed from Boria, corrected district
      cat: 'old-industrial',
      cLat: 21.1900, cLon: 81.3700, // Corrected: Borai is near Durg, west of Bhilai
      rows: 4, cols: 5, pw: 0.0011, ph: 0.0009, gap: 0.0003, angle: 0.07,
      nPlots: 19, occupiedPct: 0.74, encroachPct: 0.16, unauthPct: 0.05, greenPct: 0.0,
      companies: ['Hira Ferro Alloys Ltd.', 'Topworth Steel & Power', 'Shri Bajrang Power & Ispat']
    }),
  ];
}

/* ═══════════════════════════════════════════════════════
   Component
   ═══════════════════════════════════════════════════════ */

export default function CSIDCMapView({ selectedAreaId, onSelectArea, zones: zonesProp, style }: CSIDCMapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInst = useRef<L.Map | null>(null);
  const catLayersRef = useRef<Record<string, L.LayerGroup>>({});
  const zoneLabelsRef = useRef<L.LayerGroup | null>(null);
  const plotLabelsRef = useRef<L.LayerGroup | null>(null);

  const [basemap, setBasemap] = useState<'satellite' | 'street' | 'topo'>('satellite');
  const [activeLayers, setActiveLayers] = useState<Set<string>>(
    new Set(['land-bank', 'industrial-area', 'old-industrial', 'directorate'])
  );
  const [zoomLevel, setZoomLevel] = useState(10);

  // Use provided zones or generate once per mount (dynamic)
  const generatedZones = useMemo(() => generateAllZones(), []);
  const zones = zonesProp || generatedZones;

  /* ─── Map initialisation ─── */
  useEffect(() => {
    if (!mapRef.current || mapInst.current) return;

    const map = L.map(mapRef.current, {
      center: [21.21, 81.55],
      zoom: 10,
      zoomControl: false,
      attributionControl: true,
      minZoom: 7,
      maxZoom: 19,
    });
    mapInst.current = map;

    // Zoom control top-left
    L.control.zoom({ position: 'topleft' }).addTo(map);
    L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map);

    // Tile layers
    const tiles: Record<string, L.TileLayer> = {
      satellite: L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 19, attribution: 'Imagery &copy; Esri' }
      ),
      street: L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        { maxZoom: 19, attribution: '&copy; OpenStreetMap' }
      ),
      topo: L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 19, attribution: 'Tiles &copy; Esri' }
      ),
    };
    tiles.satellite.addTo(map);
    (map as any)._cTiles = tiles;
    (map as any)._cBase = 'satellite';

    // Category layer groups
    ['land-bank', 'industrial-area', 'old-industrial', 'directorate'].forEach(cat => {
      catLayersRef.current[cat] = L.layerGroup().addTo(map);
    });

    // Label groups
    zoneLabelsRef.current = L.layerGroup().addTo(map);
    plotLabelsRef.current = L.layerGroup().addTo(map);

    // Zoom tracking
    map.on('zoomend', () => setZoomLevel(map.getZoom()));

    return () => {
      map.remove();
      mapInst.current = null;
      catLayersRef.current = {};
      zoneLabelsRef.current = null;
      plotLabelsRef.current = null;
    };
  }, []);

  /* ─── Render zones & plots ─── */
  useEffect(() => {
    const map = mapInst.current;
    if (!map) return;

    // Clear everything
    Object.values(catLayersRef.current).forEach((lg: L.LayerGroup) => lg.clearLayers());
    zoneLabelsRef.current?.clearLayers();
    plotLabelsRef.current?.clearLayers();

    zones.forEach((zone: Zone) => {
      const lg = catLayersRef.current[zone.cat];
      if (!lg) return;

      // ── Zone boundary polygon ──
      const boundary = L.polygon(zone.boundary as L.LatLngExpression[], {
        color: categoryBorderColor(zone.cat),
        weight: 2.5,
        fillColor: categoryFillColor(zone.cat),
        fillOpacity: 0.25,
        dashArray: '10 5',
      });
      boundary.bindPopup(`
        <div style="min-width:200px;font-family:system-ui">
          <div style="font-weight:700;font-size:14px;color:#1F3A5F;margin-bottom:6px">${zone.name}</div>
          <div style="font-size:12px;color:#6B7C93;margin-bottom:8px">${zone.district} District</div>
          <table style="font-size:11px;width:100%;border-collapse:collapse">
            <tr><td style="padding:2px 0;color:#6B7C93">Total Plots</td><td style="text-align:right;font-weight:600">${zone.plots.length}</td></tr>
            <tr><td style="padding:2px 0;color:#6B7C93">Occupied</td><td style="text-align:right;font-weight:600;color:#E53935">${zone.plots.filter((p: PlotPoly) => p.status === 'occupied').length}</td></tr>
            <tr><td style="padding:2px 0;color:#6B7C93">Vacant</td><td style="text-align:right;font-weight:600;color:#F48FB1">${zone.plots.filter((p: PlotPoly) => p.status === 'vacant').length}</td></tr>
            <tr><td style="padding:2px 0;color:#6B7C93">Encroachments</td><td style="text-align:right;font-weight:600;color:#B71C1C">${zone.plots.filter((p: PlotPoly) => p.status === 'encroachment').length}</td></tr>
            <tr><td style="padding:2px 0;color:#6B7C93">Compliance</td><td style="text-align:right;font-weight:600;color:#2E7D32">${zone.compliance}%</td></tr>
          </table>
        </div>
      `);
      boundary.on('click', () => onSelectArea?.(zone.id));
      boundary.addTo(lg);

      // ── Zone name label (visible at zoom 10-12) ──
      const zoneLbl = L.marker(zone.center as L.LatLngExpression, {
        icon: L.divIcon({
          className: 'csidc-zone-label',
          html: `<span>${zone.name}</span>`,
          iconSize: [140, 20],
          iconAnchor: [70, 10],
        }),
        interactive: false,
      });
      zoneLbl.addTo(zoneLabelsRef.current!);

      // ── Individual plots ──
      zone.plots.forEach((plot: PlotPoly) => {
        const poly = L.polygon(plot.coords as L.LatLngExpression[], {
          color: statusColor(plot.status),
          weight: 1.2,
          fillColor: statusColor(plot.status),
          fillOpacity: 0.65,
        });

        poly.bindPopup(`
          <div style="min-width:200px;font-family:system-ui">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <span style="font-weight:700;font-size:13px;color:#1F3A5F">Plot ${plot.num}</span>
              <span style="font-size:10px;padding:2px 8px;border-radius:9999px;font-weight:600;color:#fff;background:${statusColor(plot.status)}">${plot.status.replace('-', ' ').toUpperCase()}</span>
            </div>
            <table style="font-size:11px;width:100%;border-collapse:collapse">
              <tr><td style="padding:2px 0;color:#6B7C93">ID</td><td style="text-align:right;font-weight:500">${plot.id}</td></tr>
              <tr><td style="padding:2px 0;color:#6B7C93">Allottee</td><td style="text-align:right;font-weight:500">${plot.allottee}</td></tr>
              <tr><td style="padding:2px 0;color:#6B7C93">Area</td><td style="text-align:right;font-weight:500">${plot.areaSqM.toLocaleString()} m²</td></tr>
              <tr><td style="padding:2px 0;color:#6B7C93">Zone</td><td style="text-align:right;font-weight:500">${zone.name}</td></tr>
            </table>
          </div>
        `);

        poly.on('mouseover', function (this: L.Polygon) {
          this.setStyle({ fillOpacity: 0.9, weight: 3 });
          this.bringToFront();
        });
        poly.on('mouseout', function (this: L.Polygon) {
          this.setStyle({ fillOpacity: 0.65, weight: 1.2 });
        });
        poly.addTo(lg);

        // ── Plot number label (visible at zoom >= 14) ──
        const center = poly.getBounds().getCenter();
        const lbl = L.marker(center, {
          icon: L.divIcon({
            className: 'csidc-plot-label',
            html: `<span>${plot.num}</span>`,
            iconSize: [24, 14],
            iconAnchor: [12, 7],
          }),
          interactive: false,
        });
        lbl.addTo(plotLabelsRef.current!);
      });
    });
  }, [zones, onSelectArea]);

  /* ─── Toggle label visibility by zoom ─── */
  useEffect(() => {
    const map = mapInst.current;
    if (!map) return;

    // Zone labels: show 8-13
    if (zoneLabelsRef.current) {
      if (zoomLevel >= 8 && zoomLevel <= 13) {
        if (!map.hasLayer(zoneLabelsRef.current)) zoneLabelsRef.current.addTo(map);
      } else {
        if (map.hasLayer(zoneLabelsRef.current)) map.removeLayer(zoneLabelsRef.current);
      }
    }

    // Plot labels: show >= 14
    if (plotLabelsRef.current) {
      if (zoomLevel >= 14) {
        if (!map.hasLayer(plotLabelsRef.current)) plotLabelsRef.current.addTo(map);
      } else {
        if (map.hasLayer(plotLabelsRef.current)) map.removeLayer(plotLabelsRef.current);
      }
    }
  }, [zoomLevel]);

  /* ─── Layer toggling ─── */
  useEffect(() => {
    const map = mapInst.current;
    if (!map) return;
    Object.entries(catLayersRef.current).forEach(([cat, lg]: [string, L.LayerGroup]) => {
      if (activeLayers.has(cat) && !map.hasLayer(lg)) lg.addTo(map);
      else if (!activeLayers.has(cat) && map.hasLayer(lg)) map.removeLayer(lg);
    });
  }, [activeLayers]);

  /* ─── Fly to selected area ─── */
  useEffect(() => {
    if (!selectedAreaId || !mapInst.current) return;
    const zone = zones.find((z: Zone) => z.id === selectedAreaId);
    if (zone) {
      mapInst.current.flyTo(zone.center as L.LatLngExpression, 14, { duration: 1.2 });
    }
  }, [selectedAreaId, zones]);

  /* ─── Basemap switch ─── */
  const switchBasemap = (newBase: 'satellite' | 'street' | 'topo') => {
    const map = mapInst.current;
    if (!map) return;
    const tiles = (map as any)._cTiles;
    const curr = (map as any)._cBase;
    if (curr === newBase) return;
    map.removeLayer(tiles[curr]);
    tiles[newBase].addTo(map);
    tiles[newBase].bringToBack();
    (map as any)._cBase = newBase;
    setBasemap(newBase);
  };

  const toggleLayer = (cat: string) => {
    setActiveLayers((prev: Set<string>) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat); else next.add(cat);
      return next;
    });
  };

  // Layer sidebar config
  const layerButtons: { cat: string; label: string; icon: string; desc: string }[] = [
    { cat: 'land-bank', label: 'Land Bank', icon: '🏗️', desc: 'SEZ & new developments' },
    { cat: 'industrial-area', label: 'Industrial Area', icon: '🏭', desc: 'Active industrial zones' },
    { cat: 'old-industrial', label: 'Old Industrial Area', icon: '🏚️', desc: 'Legacy industrial estates' },
    { cat: 'directorate', label: 'Directorate Industrial Area', icon: '🏛️', desc: 'Govt. managed zones' },
  ];

  const toolButtons = [
    { label: 'Measure', icon: '📏' },
    { label: 'Search', icon: '🔍' },
    { label: 'Export', icon: '📥' },
  ];

  const totalPlots = zones.reduce((a: number, z: Zone) => a + z.plots.length, 0);
  const totalEncroach = zones.reduce((a: number, z: Zone) => a + z.plots.filter((p: PlotPoly) => p.status === 'encroachment').length, 0);

  return (
    <div className="relative w-full h-full" style={style}>
      {/* Map container */}
      <div ref={mapRef} className="absolute inset-0" />

      {/* ── CSIDC Header Banner ── */}
      <div
        className="absolute top-0 left-0 right-0 z-[1001] flex items-center justify-between px-6 py-2.5"
        style={{ background: 'linear-gradient(135deg, #1a237e 0%, #283593 50%, #1565c0 100%)' }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md">
            <span className="text-lg">⚙️</span>
          </div>
          <div>
            <div className="text-white font-bold text-sm tracking-wide">
              CHHATTISGARH STATE INDUSTRIAL DEVELOPMENT CORPORATIONS
            </div>
            <div className="text-blue-200 text-[10px]">
              GIS-Based Industrial Land Monitoring System &nbsp;•&nbsp; {totalPlots} Plots Mapped &nbsp;•&nbsp; {zones.length} Industrial Zones
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-[10px] text-blue-200">Last Updated</div>
            <div className="text-xs text-white font-semibold">{new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
          </div>
          <div className="px-3 py-1.5 rounded text-[10px] font-bold text-white" style={{ background: totalEncroach > 15 ? '#C62828' : '#F9A825' }}>
            {totalEncroach} Violations Detected
          </div>
        </div>
      </div>

      {/* ── Left Sidebar — Layer Controls ── */}
      <div className="absolute left-4 z-[1000] flex flex-col gap-2" style={{ top: '70px' }}>
        <div className="bg-white rounded-xl shadow-xl p-2 flex flex-col gap-1.5" style={{ border: '1px solid #DDE2E7' }}>
          {layerButtons.map(btn => (
            <button
              key={btn.cat}
              onClick={() => toggleLayer(btn.cat)}
              className={`w-[72px] rounded-lg flex flex-col items-center justify-center text-center transition-all py-2.5 px-1 ${
                activeLayers.has(btn.cat)
                  ? 'ring-2 ring-blue-500 bg-blue-50'
                  : 'hover:bg-gray-50'
              }`}
              style={{ border: `1.5px solid ${activeLayers.has(btn.cat) ? '#1565C0' : '#DDE2E7'}` }}
              title={btn.desc}
            >
              <span className="text-2xl mb-1">{btn.icon}</span>
              <span
                className="text-[8px] font-semibold leading-tight"
                style={{ color: activeLayers.has(btn.cat) ? '#1565C0' : '#4a5568' }}
              >
                {btn.label.split(' ').map((w, i) => <span key={i}>{w}<br /></span>)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Right Sidebar — Tools ── */}
      <div className="absolute right-4 z-[1000] flex flex-col gap-2" style={{ top: '70px' }}>
        <div className="bg-white rounded-xl shadow-xl p-2 flex flex-col gap-1.5" style={{ border: '1px solid #DDE2E7' }}>
          {toolButtons.map(tool => (
            <button
              key={tool.label}
              className="w-[64px] h-[60px] rounded-lg flex flex-col items-center justify-center hover:bg-gray-50 transition-all"
              style={{ border: '1.5px solid #DDE2E7' }}
              title={tool.label}
            >
              <span className="text-xl mb-0.5">{tool.icon}</span>
              <span className="text-[9px] font-semibold" style={{ color: '#4a5568' }}>{tool.label}</span>
            </button>
          ))}
        </div>

        {/* Quick‐jump zone buttons */}
        <div className="bg-white rounded-xl shadow-xl p-2" style={{ border: '1px solid #DDE2E7', maxHeight: '220px', overflowY: 'auto' }}>
          <div className="text-[9px] font-bold mb-1.5 text-center" style={{ color: '#1F3A5F' }}>Fly To</div>
          {zones.map(z => (
            <button
              key={z.id}
              onClick={() => {
                mapInst.current?.flyTo(z.center as L.LatLngExpression, 14, { duration: 1 });
                onSelectArea?.(z.id);
              }}
              className="w-full text-left text-[8px] px-2 py-1.5 rounded hover:bg-blue-50 transition-all truncate block"
              style={{ color: '#2C3E50' }}
              title={z.name}
            >
              <span className="inline-block w-2 h-2 rounded-sm mr-1.5 align-middle" style={{ background: categoryBorderColor(z.cat) }} />
              {z.name}
            </button>
          ))}
        </div>
      </div>

      {/* ── Bottom Center — Base Map Selector ── */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[1000]">
        <div
          className="bg-white rounded-full shadow-xl px-5 py-2.5 flex items-center gap-4"
          style={{ border: '1px solid #DDE2E7' }}
        >
          <span className="text-xs font-bold flex items-center gap-1.5" style={{ color: '#1F3A5F' }}>
            🌍 Base Map
          </span>
          {(['satellite', 'street', 'topo'] as const).map(bm => (
            <button
              key={bm}
              onClick={() => switchBasemap(bm)}
              className={`w-12 h-12 rounded-full overflow-hidden transition-all border-2 ${
                basemap === bm ? 'border-blue-600 scale-110 shadow-lg' : 'border-gray-200 opacity-70 hover:opacity-100'
              }`}
              title={bm === 'satellite' ? 'Satellite View' : bm === 'street' ? 'Street Map' : 'Topographic'}
            >
              <img
                src={
                  bm === 'satellite'
                    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/3/3/4'
                    : bm === 'street'
                    ? 'https://tile.openstreetmap.org/3/3/4.png'
                    : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/3/3/4'
                }
                className="w-full h-full object-cover"
                alt={bm}
              />
            </button>
          ))}
        </div>
      </div>

      {/* ── Bottom Left — Legend ── */}
      <div className="absolute bottom-6 left-4 z-[1000]">
        <div className="bg-white/95 backdrop-blur rounded-xl shadow-xl p-3.5" style={{ border: '1px solid #DDE2E7' }}>
          <div className="text-[11px] font-bold mb-2" style={{ color: '#1F3A5F' }}>Plot Status</div>
          <div className="space-y-1.5">
            {[
              { label: 'Occupied', color: '#E53935' },
              { label: 'Vacant', color: '#F48FB1' },
              { label: 'Encroachment', color: '#B71C1C' },
              { label: 'Unauthorized', color: '#FF8F00' },
              { label: 'Green Belt', color: '#66BB6A' },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-2">
                <div
                  className="w-5 h-3.5 rounded-sm"
                  style={{ backgroundColor: item.color, border: `1px solid ${item.color}`, opacity: 0.85 }}
                />
                <span className="text-[10px] font-medium" style={{ color: '#2C3E50' }}>{item.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-2.5 pt-2" style={{ borderTop: '1px solid #DDE2E7' }}>
            <div className="text-[11px] font-bold mb-1.5" style={{ color: '#1F3A5F' }}>Zone Boundary</div>
            <div className="space-y-1">
              {[
                { label: 'Industrial Area', color: '#EF5350' },
                { label: 'Land Bank / SEZ', color: '#EC407A' },
                { label: 'Old Industrial', color: '#8D6E63' },
                { label: 'Directorate', color: '#42A5F5' },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-2">
                  <div
                    className="w-5 h-0.5"
                    style={{ backgroundColor: item.color, borderTop: `2px dashed ${item.color}` }}
                  />
                  <span className="text-[10px] font-medium" style={{ color: '#2C3E50' }}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom Right — Attribution ── */}
      <div className="absolute bottom-6 right-4 z-[1000]">
        <div className="bg-white/90 backdrop-blur rounded-lg px-3 py-1.5 shadow" style={{ border: '1px solid #DDE2E7' }}>
          <span className="text-[10px] font-semibold" style={{ color: '#1565C0' }}>Powered by CSIDC</span>
        </div>
      </div>

      {/* ── Stats Bar (top right, below tools) ── */}
      <div className="absolute right-4 z-[1000]" style={{ bottom: '90px' }}>
        <div className="bg-white/95 backdrop-blur rounded-xl shadow-xl p-3" style={{ border: '1px solid #DDE2E7', width: '64px' }}>
          <div className="text-center mb-2">
            <div className="text-[9px] font-medium" style={{ color: '#6B7C93' }}>Zoom</div>
            <div className="text-sm font-bold" style={{ color: '#1F3A5F' }}>{zoomLevel}</div>
          </div>
          <div className="text-center">
            <div className="text-[9px] font-medium" style={{ color: '#6B7C93' }}>Plots</div>
            <div className="text-sm font-bold" style={{ color: '#1F3A5F' }}>{totalPlots}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
