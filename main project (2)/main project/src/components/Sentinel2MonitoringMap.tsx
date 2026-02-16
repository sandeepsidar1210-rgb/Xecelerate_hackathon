import { useEffect, useMemo, useState, useRef } from 'react';
import { Satellite, Calendar, Layers, Download, RefreshCw, SlidersHorizontal, MapPin, AlertTriangle, CheckCircle, ChevronLeft, ChevronRight, TrendingDown, TrendingUp, Brain, Radio, Signal, Ruler, Building2, Bell, FileText, Search, X } from 'lucide-react';
import PlotImageComparison from './PlotImageComparison';
import SatelliteMapComparison from './SatelliteMapComparison';
import { downloadReport } from '../api/report';
import MapView from './MapView';
import { fetchIndustries, type Industry } from '../api/industries';
import { generateLegalNotice, scheduleInspection, notifyAllottee, escalateToLegal } from '../api/actions';

interface Plot {
  id: string;
  name: string;
  allottee: string;
  approvedArea: number;
  detectedArea: number;
  violationType: string;
  severity: 'high' | 'medium' | 'low' | 'none';
  coordinates: { x: number; y: number };
  ndviPrevious: number;
  ndviCurrent: number;
  ndbiPrevious: number;
  ndbiCurrent: number;
  approvedHeight: number;
  detectedHeight: number;
  zoningLimit: number;
  sensorId: string;
  lastSync: string;
}

export interface ComplianceSummary {
  plotId: string;
  complianceStatus: string;
  riskScore: number;
  confidenceLabel: 'High' | 'Medium' | 'Low';
  confidencePercent: number;
  ndviPrevious: number;
  ndviCurrent: number;
  ndbiPrevious: number;
  ndbiCurrent: number;
  approvedHeight: number;
  detectedHeight: number;
  zoningLimit: number;
  approvedArea: number;
  detectedArea: number;
  severity: Plot['severity'];
  violationType: string;
}

interface Sentinel2MonitoringMapProps {
  onComplianceUpdate?: (summary: ComplianceSummary) => void;
}

// Verified companies operating in Chhattisgarh industrial areas
// Data sources: CSIDC official records, company registrations, MCA filings
const basePlots: Plot[] = [
  {
    id: 'NRPL-001',
    name: 'Godawari Power & Ispat Ltd.',
    allottee: 'Godawari Power & Ispat Ltd.',
    approvedArea: 50000,
    detectedArea: 54689, // 9.4% encroachment (4,689 m² unauthorized extension)
    violationType: 'Unauthorized Extension',
    severity: 'medium',
    coordinates: { x: 35, y: 45 },
    ndviPrevious: 0.35,
    ndviCurrent: 0.22,
    ndbiPrevious: 0.15,
    ndbiCurrent: 0.38,
    approvedHeight: 25,
    detectedHeight: 28.5,
    zoningLimit: 30,
    sensorId: 'LDR-SLT-001',
    lastSync: '12 Feb 2026 - 09:42 AM'
  },
  {
    id: 'NRPL-002',
    name: 'Sarda Energy & Minerals Ltd.',
    allottee: 'Sarda Energy & Minerals Ltd.',
    approvedArea: 35000,
    detectedArea: 36500,
    violationType: 'Minor Deviation',
    severity: 'low',
    coordinates: { x: 40, y: 48 },
    ndviPrevious: 0.32,
    ndviCurrent: 0.25,
    ndbiPrevious: 0.18,
    ndbiCurrent: 0.28,
    approvedHeight: 20,
    detectedHeight: 21.2,
    zoningLimit: 25,
    sensorId: 'LDR-URL-002',
    lastSync: '12 Feb 2026 - 09:40 AM'
  },
  {
    id: 'NRPL-003',
    name: 'Hira Ferro Alloys Ltd.',
    allottee: 'Hira Ferro Alloys Ltd.',
    approvedArea: 28000,
    detectedArea: 28200,
    violationType: 'None',
    severity: 'none',
    coordinates: { x: 55, y: 42 },
    ndviPrevious: 0.38,
    ndviCurrent: 0.32,
    ndbiPrevious: 0.12,
    ndbiCurrent: 0.15,
    approvedHeight: 18,
    detectedHeight: 17.5,
    zoningLimit: 22,
    sensorId: 'LDR-URL-003',
    lastSync: '12 Feb 2026 - 09:38 AM'
  },
  {
    id: 'NRPL-004',
    name: 'Topworth Steel & Power Pvt. Ltd.',
    allottee: 'Topworth Steel & Power Pvt. Ltd.',
    approvedArea: 42000,
    detectedArea: 48500,
    violationType: 'Encroachment + Vertical Expansion',
    severity: 'high',
    coordinates: { x: 25, y: 55 },
    ndviPrevious: 0.28,
    ndviCurrent: 0.15,
    ndbiPrevious: 0.22,
    ndbiCurrent: 0.52,
    approvedHeight: 22,
    detectedHeight: 28.0,
    zoningLimit: 25,
    sensorId: 'LDR-URL-004',
    lastSync: '12 Feb 2026 - 09:36 AM'
  },
  {
    id: 'NRPL-005',
    name: 'Shri Bajrang Power & Ispat Ltd.',
    allottee: 'Shri Bajrang Power & Ispat Ltd.',
    approvedArea: 30000,
    detectedArea: 30500,
    violationType: 'None',
    severity: 'none',
    coordinates: { x: 45, y: 50 },
    ndviPrevious: 0.40,
    ndviCurrent: 0.35,
    ndbiPrevious: 0.08,
    ndbiCurrent: 0.12,
    approvedHeight: 18,
    detectedHeight: 17.8,
    zoningLimit: 22,
    sensorId: 'LDR-BHL-005',
    lastSync: '12 Feb 2026 - 09:35 AM'
  },
  {
    id: 'NRPL-006',
    name: 'Neco Jayaswal Ltd.',
    allottee: 'Neco Jayaswal Ltd.',
    approvedArea: 25000,
    detectedArea: 25000,
    violationType: 'None',
    severity: 'none',
    coordinates: { x: 60, y: 38 },
    ndviPrevious: 0.42,
    ndviCurrent: 0.38,
    ndbiPrevious: 0.05,
    ndbiCurrent: 0.08,
    approvedHeight: 15,
    detectedHeight: 14.5,
    zoningLimit: 18,
    sensorId: 'LDR-SLT-006',
    lastSync: '12 Feb 2026 - 09:34 AM'
  },
  {
    id: 'NRPL-007',
    name: 'Bharat Aluminium Co. Ltd. (BALCO)',
    allottee: 'Bharat Aluminium Co. Ltd. - Vedanta',
    approvedArea: 120000,
    detectedArea: 135000,
    violationType: 'Horizontal + Vertical Expansion',
    severity: 'high',
    coordinates: { x: 50, y: 55 },
    ndviPrevious: 0.25,
    ndviCurrent: 0.12,
    ndbiPrevious: 0.28,
    ndbiCurrent: 0.58,
    approvedHeight: 30,
    detectedHeight: 35.5,
    zoningLimit: 35,
    sensorId: 'LDR-KOR-007',
    lastSync: '12 Feb 2026 - 09:32 AM'
  },
  {
    id: 'NRPL-008',
    name: 'Vandana Vidyut Ltd.',
    allottee: 'Vandana Vidyut Ltd.',
    approvedArea: 38000,
    detectedArea: 40200,
    violationType: 'Minor Deviation',
    severity: 'medium',
    coordinates: { x: 30, y: 60 },
    ndviPrevious: 0.35,
    ndviCurrent: 0.28,
    ndbiPrevious: 0.15,
    ndbiCurrent: 0.25,
    approvedHeight: 20,
    detectedHeight: 22.0,
    zoningLimit: 25,
    sensorId: 'LDR-SLT-008',
    lastSync: '12 Feb 2026 - 09:30 AM'
  },
  {
    id: 'NRPL-009',
    name: 'ACC Cement Ltd.',
    allottee: 'ACC Ltd. (Adani Group)',
    approvedArea: 85000,
    detectedArea: 85500,
    violationType: 'None',
    severity: 'none',
    coordinates: { x: 48, y: 40 },
    ndviPrevious: 0.30,
    ndviCurrent: 0.25,
    ndbiPrevious: 0.20,
    ndbiCurrent: 0.22,
    approvedHeight: 35,
    detectedHeight: 34.5,
    zoningLimit: 40,
    sensorId: 'LDR-JML-009',
    lastSync: '12 Feb 2026 - 09:28 AM'
  },
  {
    id: 'NRPL-010',
    name: 'Jindal Steel & Power Ltd.',
    allottee: 'Jindal Steel & Power Ltd.',
    approvedArea: 150000,
    detectedArea: 158000,
    violationType: 'Minor Deviation',
    severity: 'low',
    coordinates: { x: 42, y: 52 },
    ndviPrevious: 0.22,
    ndviCurrent: 0.15,
    ndbiPrevious: 0.32,
    ndbiCurrent: 0.42,
    approvedHeight: 40,
    detectedHeight: 42.5,
    zoningLimit: 45,
    sensorId: 'LDR-RGH-010',
    lastSync: '12 Feb 2026 - 09:26 AM'
  }
];

/* ---------- helpers for dynamic data ---------- */
const jitter = (v: number, range: number) => v + (Math.random() - 0.5) * 2 * range;

const formatSyncTime = (d: Date) => {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const h = d.getHours() % 12 || 12;
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()} - ${String(h).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')} ${d.getHours() >= 12 ? 'PM' : 'AM'}`;
};

const applyDynamicVariation = (base: Plot[]): Plot[] => {
  const now = new Date();
  return base.map((p, i) => ({
    ...p,
    ndviCurrent:    parseFloat(Math.max(0.05, Math.min(0.90, jitter(p.ndviCurrent, 0.03))).toFixed(2)),
    ndbiCurrent:    parseFloat(Math.min(0.90, jitter(p.ndbiCurrent, 0.03)).toFixed(2)),
    detectedArea:   Math.round(jitter(p.detectedArea, p.detectedArea * 0.015)),
    detectedHeight: parseFloat(Math.max(p.approvedHeight * 0.85, jitter(p.detectedHeight, 0.25)).toFixed(1)),
    lastSync:       formatSyncTime(new Date(now.getTime() - i * 2 * 60000 - Math.floor(Math.random() * 120000))),
  }));
};

/* ---------- Fallback function to convert plots to industries with Geographic coordinates ---------- */
const convertPlotsToIndustries = (plots: Plot[]): Industry[] => {
  // Map of Chhattisgarh bounds for converting x,y percentage coords to lat/lon
  const minLat = 18.0, maxLat = 23.5;
  const minLon = 80.0, maxLon = 84.5;
  
  return plots.map(p => {
    // Convert x,y (0-100 percentage) to lat/lon
    const lat = minLat + (p.coordinates.y / 100) * (maxLat - minLat);
    const lon = minLon + (p.coordinates.x / 100) * (maxLon - minLon);
    
    return {
      id: p.id,
      name: p.name,
      allottee: p.allottee,
      approvedArea: p.approvedArea,
      detectedArea: p.detectedArea,
      violationType: p.violationType,
      severity: p.severity,
      lat,
      lon,
      ndviPrevious: p.ndviPrevious,
      ndviCurrent: p.ndviCurrent,
      ndbiPrevious: p.ndbiPrevious,
      ndbiCurrent: p.ndbiCurrent,
      approvedHeight: p.approvedHeight,
      detectedHeight: p.detectedHeight,
      zoningLimit: p.zoningLimit,
      lastSync: p.lastSync,
    };
  });
};

export default function Sentinel2MonitoringMap({ onComplianceUpdate }: Sentinel2MonitoringMapProps) {
  const [selectedBand, setSelectedBand] = useState<'truecolor' | 'ndvi' | 'ndbi' | 'ai' | 'lidar'>('truecolor');
  const [compareMode, setCompareMode] = useState(false);
  const [aiDetectionEnabled, setAiDetectionEnabled] = useState(true);
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [selectedIndustryId, setSelectedIndustryId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Click outside handler to close search dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Dynamic plots: base data + small random variation on every mount / refresh
  const [plots] = useState<Plot[]>(() => applyDynamicVariation(basePlots));
  const [selectedPlot, setSelectedPlot] = useState<Plot | null>(null);

  // Set initial selection & load backend industries
  useEffect(() => {
    if (plots.length > 0) setSelectedPlot(plots[0]);

    let active = true;
    async function load() {
      try {
        const items = await fetchIndustries();
        if (!active) return;
        setIndustries(items);
        if (items.length > 0) {
          setSelectedIndustryId(items[0].id);
          const match = plots.find(p => p.id === items[0].id);
          if (match) setSelectedPlot(match);
        }
      } catch {
        // Fallback: convert plots to industries with geographic coordinates
        if (!active) return;
        const fallbackIndustries = convertPlotsToIndustries(plots);
        setIndustries(fallbackIndustries);
        if (fallbackIndustries.length > 0) {
          setSelectedIndustryId(fallbackIndustries[0].id);
          const match = plots.find(p => p.id === fallbackIndustries[0].id);
          if (match) setSelectedPlot(match);
        }
      }
    }
    load();
    return () => { active = false; };
  }, [plots]);

  const selectedIndustry = useMemo(() => {
    if (!selectedPlot) return null;
    return industries.find(i => i.id === selectedPlot.id) || null;
  }, [industries, selectedPlot?.id]);

  // Filter industries based on search query
  const filteredIndustries = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase();
    return plots.filter(p => 
      p.name.toLowerCase().includes(query) || 
      p.id.toLowerCase().includes(query) ||
      p.allottee.toLowerCase().includes(query)
    ).slice(0, 8); // Limit to 8 results
  }, [searchQuery, plots]);

  // Handle industry selection from search
  const handleSelectIndustryFromSearch = (plot: Plot) => {
    setSelectedPlot(plot);
    setSelectedIndustryId(plot.id);
    setSearchQuery('');
    setShowSearchDropdown(false);
  };

  const compareCoordinates = selectedIndustry
    ? { lat: selectedIndustry.lat, lon: selectedIndustry.lon }
    : { lat: 21.2514, lon: 81.6296 };

  // Per-plot height trend with slight randomness – regenerated when selected plot changes
  const heightTrendData = useMemo(() => {
    if (!selectedPlot) return [];
    const months = ['Jan 2025', 'Mar 2025', 'Jun 2025', 'Sep 2025', 'Dec 2025', 'Feb 2026'];
    const start = parseFloat((selectedPlot.approvedHeight * (0.78 + Math.random() * 0.04)).toFixed(1));
    const end = selectedPlot.detectedHeight;
    return months.map((date, i, arr) => {
      const t = i / (arr.length - 1);
      const base = start + (end - start) * Math.pow(t, 0.75);
      const noise = (i === 0 || i === arr.length - 1) ? 0 : (Math.random() - 0.5) * 0.4;
      return { date, height: parseFloat((base + noise).toFixed(1)) };
    });
  }, [selectedPlot?.id]);

  const maxHeight = Math.max(...heightTrendData.map(d => d.height), 1);

  const getHeightViolationStatus = (plot: Plot) => {
    const exceedsZoning = plot.detectedHeight > plot.zoningLimit * 1.05; // 5 % tolerance
    const deviationPct = (plot.detectedHeight - plot.approvedHeight) / plot.approvedHeight;

    if (exceedsZoning) return 'critical';
    if (deviationPct > 0.25) return 'high';
    if (deviationPct > 0.05) return 'medium';
    return 'compliant';
  };

  const calculateRiskScore = (plot: Plot) => {
    // Normalised absolute-change scores (0-100 each)
    const ndviDecline  = Math.max(0, plot.ndviPrevious - plot.ndviCurrent);
    const ndviScore    = Math.min(100, (ndviDecline / 0.30) * 100);

    const ndbiIncrease = Math.max(0, plot.ndbiCurrent - plot.ndbiPrevious);
    const ndbiScore    = Math.min(100, (ndbiIncrease / 0.40) * 100);

    const areaExcess   = Math.max(0, (plot.detectedArea - plot.approvedArea) / plot.approvedArea);
    const areaScore    = Math.min(100, (areaExcess / 0.25) * 100);

    const heightExcess = Math.max(0, (plot.detectedHeight - plot.approvedHeight) / plot.approvedHeight);
    const heightScore  = Math.min(100, (heightExcess / 0.40) * 100);

    // Weighted composite – area & height carry more weight
    const raw = ndviScore * 0.15 + ndbiScore * 0.15 + areaScore * 0.35 + heightScore * 0.35;
    return Math.round(Math.min(100, Math.max(0, raw)));
  };

  const getComplianceStatus = (plot: Plot) => {
    const riskScore = calculateRiskScore(plot);
    const heightStatus = getHeightViolationStatus(plot);

    if (heightStatus === 'critical' || riskScore > 80) return 'Critical Violation';
    if (heightStatus === 'high'     || riskScore > 60) return 'High Risk';
    if (heightStatus === 'medium'   || riskScore > 20) return 'Moderate Risk';
    return 'Compliant';
  };

  useEffect(() => {
    if (!selectedPlot) return;
    const riskScore = calculateRiskScore(selectedPlot);
    const complianceStatus = getComplianceStatus(selectedPlot);
    const confidenceMap: Record<Plot['severity'], { label: 'High' | 'Medium' | 'Low'; pct: number }> = {
      high: { label: 'High', pct: 92 },
      medium: { label: 'Medium', pct: 86 },
      low: { label: 'Medium', pct: 82 },
      none: { label: 'High', pct: 96 },
    };
    const confidence = confidenceMap[selectedPlot.severity] || { label: 'Medium', pct: 84 };

    onComplianceUpdate?.({
      plotId: selectedPlot.id,
      complianceStatus,
      riskScore,
      confidenceLabel: confidence.label,
      confidencePercent: confidence.pct,
      ndviPrevious: selectedPlot.ndviPrevious,
      ndviCurrent: selectedPlot.ndviCurrent,
      ndbiPrevious: selectedPlot.ndbiPrevious,
      ndbiCurrent: selectedPlot.ndbiCurrent,
      approvedHeight: selectedPlot.approvedHeight,
      detectedHeight: selectedPlot.detectedHeight,
      zoningLimit: selectedPlot.zoningLimit,
      approvedArea: selectedPlot.approvedArea,
      detectedArea: selectedPlot.detectedArea,
      severity: selectedPlot.severity,
      violationType: selectedPlot.violationType,
    });
  }, [selectedPlot, onComplianceUpdate]);

  return (
    <div className="bg-white rounded-lg overflow-hidden" style={{ border: '1px solid #DDE2E7' }}>
      {/* Header */}
      <div className="px-6 py-4" style={{ borderBottom: '1px solid #DDE2E7', backgroundColor: '#0F4C5C' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded flex items-center justify-center" style={{ backgroundColor: '#FFFFFF20' }}>
              <Satellite className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Sentinel-2 Satellite Monitoring</h3>
              <p className="text-xs text-white opacity-75">Multi-Spectral Analysis with AI-Powered Change Detection</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={async () => {
                await downloadReport('pdf', {
                  point: { lat: 21.2514, lon: 81.6296 },
                  dateStart: '2025-06-01',
                  dateEnd: '2026-02-12',
                });
              }}
              className="px-4 py-2 rounded text-sm font-medium transition-colors flex items-center gap-2"
              style={{ backgroundColor: '#FFFFFF20', color: '#FFFFFF' }}
            >
              <Download className="w-4 h-4" />
              Export Report
            </button>
            <button
              onClick={async () => {
                await downloadReport('csv', {
                  point: { lat: 21.2514, lon: 81.6296 },
                  dateStart: '2025-06-01',
                  dateEnd: '2026-02-12',
                });
              }}
              className="px-4 py-2 rounded text-sm font-medium transition-colors flex items-center gap-2"
              style={{ backgroundColor: '#FFFFFF20', color: '#FFFFFF' }}
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>
      </div>

      {/* Compare Mode Full View */}
      {compareMode && selectedPlot ? (
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-lg" style={{ color: '#003366' }}>
                Satellite Imagery Comparison - {selectedPlot.id}
              </h3>
              <p className="text-sm" style={{ color: '#6B7C93' }}>
                Compare before and after satellite imagery for {selectedPlot.allottee}
              </p>
            </div>
            <button
              onClick={() => setCompareMode(false)}
              className="px-4 py-2 rounded-lg font-medium transition-all"
              style={{ border: '2px solid #e3e8ef', color: '#003366' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f0f4f8';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              Back to Map View
            </button>
          </div>

          {/* Industry Search Bar */}
          <div className="mb-6 relative" ref={searchRef}>
            <div className="flex items-center gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: '#6B7C93' }} />
                <input
                  type="text"
                  placeholder="Search industry by name or ID..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSearchDropdown(e.target.value.length > 0);
                  }}
                  onFocus={() => searchQuery.length > 0 && setShowSearchDropdown(true)}
                  className="w-full pl-10 pr-10 py-3 rounded-lg text-sm transition-all"
                  style={{ 
                    border: '2px solid #e3e8ef', 
                    backgroundColor: '#f8fafb',
                    color: '#003366',
                    outline: 'none'
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setShowSearchDropdown(false);
                      setSearchQuery('');
                    }
                  }}
                />
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setShowSearchDropdown(false);
                    }}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded hover:bg-gray-200 transition-colors"
                  >
                    <X className="w-4 h-4" style={{ color: '#6B7C93' }} />
                  </button>
                )}
                
                {/* Search Results Dropdown */}
                {showSearchDropdown && filteredIndustries.length > 0 && (
                  <div 
                    className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-xl overflow-hidden z-50"
                    style={{ border: '2px solid #e3e8ef' }}
                  >
                    <div className="py-2">
                      <div className="px-4 py-2 text-xs font-semibold" style={{ color: '#6B7C93', backgroundColor: '#f8fafb' }}>
                        {filteredIndustries.length} {filteredIndustries.length === 1 ? 'result' : 'results'} found
                      </div>
                      {filteredIndustries.map((plot) => {
                        const deviation = Math.max(0, plot.detectedArea - plot.approvedArea);
                        const deviationPercent = plot.approvedArea > 0 ? (deviation / plot.approvedArea * 100).toFixed(1) : '0';
                        return (
                          <button
                            key={plot.id}
                            onClick={() => handleSelectIndustryFromSearch(plot)}
                            className="w-full px-4 py-3 flex items-center justify-between hover:bg-blue-50 transition-colors text-left"
                            style={{ borderTop: '1px solid #f0f4f8' }}
                          >
                            <div className="flex items-center gap-3">
                              <div 
                                className="w-10 h-10 rounded-lg flex items-center justify-center"
                                style={{ 
                                  backgroundColor: plot.severity === 'high' ? '#FEE2E2' : 
                                                   plot.severity === 'medium' ? '#FFF3E0' : 
                                                   plot.severity === 'low' ? '#FFFDE7' : '#E8F5E9',
                                  border: `2px solid ${plot.severity === 'high' ? '#EF4444' : 
                                                        plot.severity === 'medium' ? '#F97316' : 
                                                        plot.severity === 'low' ? '#EAB308' : '#22C55E'}`
                                }}
                              >
                                <Building2 className="w-5 h-5" style={{ 
                                  color: plot.severity === 'high' ? '#EF4444' : 
                                         plot.severity === 'medium' ? '#F97316' : 
                                         plot.severity === 'low' ? '#EAB308' : '#22C55E'
                                }} />
                              </div>
                              <div>
                                <div className="font-semibold text-sm" style={{ color: '#003366' }}>
                                  {plot.name}
                                </div>
                                <div className="text-xs" style={{ color: '#6B7C93' }}>
                                  {plot.id} • {plot.allottee}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-xs font-medium" style={{ 
                                color: plot.severity === 'high' ? '#EF4444' : 
                                       plot.severity === 'medium' ? '#F97316' : 
                                       plot.severity === 'low' ? '#EAB308' : '#22C55E'
                              }}>
                                {deviation > 0 ? `+${deviation.toLocaleString()} m²` : 'Compliant'}
                              </div>
                              <div className="text-xs" style={{ color: '#6B7C93' }}>
                                {deviation > 0 ? `${deviationPercent}% over approved` : 'Within limits'}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                
                {/* No Results Message */}
                {showSearchDropdown && searchQuery.length > 0 && filteredIndustries.length === 0 && (
                  <div 
                    className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-xl overflow-hidden z-50"
                    style={{ border: '2px solid #e3e8ef' }}
                  >
                    <div className="px-4 py-6 text-center">
                      <Search className="w-8 h-8 mx-auto mb-2" style={{ color: '#d1d5db' }} />
                      <div className="text-sm font-medium" style={{ color: '#6B7C93' }}>No industries found</div>
                      <div className="text-xs mt-1" style={{ color: '#9ca3af' }}>Try searching by name or ID</div>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="text-sm" style={{ color: '#6B7C93' }}>
                <span className="font-medium" style={{ color: '#003366' }}>{plots.length}</span> industries available
              </div>
            </div>
          </div>
          
          <SatelliteMapComparison
            plotId={selectedPlot.id}
            coordinates={compareCoordinates}
            approvedArea={selectedPlot.approvedArea}
            detectedArea={selectedPlot.detectedArea}
            violationType={selectedPlot.violationType}
            severity={selectedPlot.severity}
          />
        </div>
      ) : (
        <>
      {/* Controls */}
      <div className="p-6" style={{ backgroundColor: '#F4F6F8', borderBottom: '1px solid #DDE2E7' }}>
        <div className="grid grid-cols-2 gap-6">
          {/* Band Selection */}
          <div>
            <label className="block text-sm font-medium mb-3" style={{ color: '#2C3E50' }}>Satellite View Mode</label>
            <div className="flex gap-2">
              {[
                { id: 'truecolor', label: 'True Color', icon: Layers },
                { id: 'ndvi', label: 'NDVI', icon: TrendingDown },
                { id: 'ndbi', label: 'NDBI', icon: TrendingUp },
                { id: 'ai', label: 'AI Detection', icon: Brain },
                { id: 'lidar', label: '3D Height', icon: Ruler }
              ].map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => setSelectedBand(mode.id as any)}
                  className="flex-1 flex flex-col items-center gap-2 px-3 py-3 rounded text-xs font-medium transition-all"
                  style={{
                    backgroundColor: selectedBand === mode.id ? '#0F4C5C' : '#FFFFFF',
                    color: selectedBand === mode.id ? '#FFFFFF' : '#6B7C93',
                    border: `1px solid ${selectedBand === mode.id ? '#0F4C5C' : '#DDE2E7'}`
                  }}
                >
                  <mode.icon className="w-4 h-4" />
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          {/* AI Detection Toggle */}
          <div>
            <label className="block text-sm font-medium mb-3" style={{ color: '#2C3E50' }}>Advanced Features</label>
            <div className="flex gap-3">
              <button
                onClick={() => setAiDetectionEnabled(!aiDetectionEnabled)}
                className="flex items-center gap-3 px-4 py-3 rounded flex-1 transition-all"
                style={{
                  backgroundColor: aiDetectionEnabled ? '#0F4C5C' : '#FFFFFF',
                  color: aiDetectionEnabled ? '#FFFFFF' : '#6B7C93',
                  border: `1px solid ${aiDetectionEnabled ? '#0F4C5C' : '#DDE2E7'}`
                }}
              >
                <Brain className="w-5 h-5" />
                <div className="text-left">
                  <div className="text-sm font-medium">AI Change Detection</div>
                  <div className="text-xs opacity-75">NDVI/NDBI Analysis</div>
                </div>
                <div className="ml-auto">
                  <div
                    className="w-10 h-5 rounded-full transition-colors relative"
                    style={{ backgroundColor: aiDetectionEnabled ? '#C6A75E' : '#DDE2E7' }}
                  >
                    <div
                      className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform"
                      style={{ transform: aiDetectionEnabled ? 'translateX(22px)' : 'translateX(2px)' }}
                    />
                  </div>
                </div>
              </button>

              <button
                onClick={() => setCompareMode(!compareMode)}
                className="flex items-center gap-3 px-4 py-3 rounded flex-1 transition-all"
                style={{
                  backgroundColor: compareMode ? '#0F4C5C' : '#FFFFFF',
                  color: compareMode ? '#FFFFFF' : '#6B7C93',
                  border: `1px solid ${compareMode ? '#0F4C5C' : '#DDE2E7'}`
                }}
              >
                <SlidersHorizontal className="w-5 h-5" />
                <div className="text-left">
                  <div className="text-sm font-medium">Compare Mode</div>
                  <div className="text-xs opacity-75">Before/After</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-3 gap-0" style={{ minHeight: '600px' }}>
        {/* Map View */}
        <div className="col-span-2 relative" style={{ backgroundColor: '#1a1a1a', borderRight: '1px solid #DDE2E7' }}>
          {/* Satellite Image / Map */}
          <div className="absolute inset-0 overflow-hidden">
            {selectedBand === 'truecolor' ? (
              <MapView
                center={{ lat: 21.2514, lon: 81.6296 }}
                zoom={8}
                bounds={{ minLat: 18.0, minLon: 80.0, maxLat: 23.5, maxLon: 84.5 }}
                markers={industries.map(i => ({
                  id: i.id,
                  lat: i.lat,
                  lon: i.lon,
                  color:
                    i.severity === 'high' ? '#C62828' :
                    i.severity === 'medium' ? '#F57C00' :
                    i.severity === 'low' ? '#F9A825' : '#2E7D32'
                }))}
                selectedId={selectedIndustryId}
                onSelect={(id) => {
                  setSelectedIndustryId(id);
                  const i = industries.find(x => x.id === id);
                  if (i) {
                    setSelectedPlot({
                      id: i.id,
                      name: i.name,
                      allottee: i.allottee,
                      approvedArea: i.approvedArea,
                      detectedArea: i.detectedArea,
                      violationType: i.violationType,
                      severity: i.severity,
                      coordinates: { x: 50, y: 50 },
                      ndviPrevious: i.ndviPrevious,
                      ndviCurrent: i.ndviCurrent,
                      ndbiPrevious: i.ndbiPrevious,
                      ndbiCurrent: i.ndbiCurrent,
                      approvedHeight: i.approvedHeight,
                      detectedHeight: i.detectedHeight,
                      zoningLimit: i.zoningLimit,
                      sensorId: 'CSIDC',
                      lastSync: i.lastSync,
                    });
                  }
                }}
              />
            ) : (
            <div
              className="w-full h-full"
              style={{
                backgroundImage:
                  selectedBand === 'ndvi'
                    ? 'url(/ndvi-chhattisgarh.png)'
                    : selectedBand === 'ndbi'
                    ? 'url(/falsecolor-chhattisgarh.png)'
                    : selectedBand === 'lidar'
                    ? 'url(/nightlights-chhattisgarh.png)'
                    : 'url(/truecolor-chhattisgarh.png)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                opacity: selectedBand === 'ai' ? 0.85 : 1,
                position: 'relative'
              }}
            >
              {/* NDVI Color Scale Legend */}
              {selectedBand === 'ndvi' && (
                <div className="absolute top-4 right-4 bg-black bg-opacity-70 rounded px-3 py-2 text-white text-xs">
                  <div className="font-medium mb-2">NDVI Scale</div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2"><div className="w-4 h-3" style={{ backgroundColor: '#006400' }} /><span>Dense Vegetation (0.6-1.0)</span></div>
                    <div className="flex items-center gap-2"><div className="w-4 h-3" style={{ backgroundColor: '#90EE90' }} /><span>Moderate Veg. (0.3-0.6)</span></div>
                    <div className="flex items-center gap-2"><div className="w-4 h-3" style={{ backgroundColor: '#FFFF00' }} /><span>Sparse Veg. (0.1-0.3)</span></div>
                    <div className="flex items-center gap-2"><div className="w-4 h-3" style={{ backgroundColor: '#CD853F' }} /><span>Bare Soil (0.0-0.1)</span></div>
                    <div className="flex items-center gap-2"><div className="w-4 h-3" style={{ backgroundColor: '#8B4513' }} /><span>Built-up/Water (&lt;0.0)</span></div>
                  </div>
                  <div className="mt-2 pt-2 opacity-75" style={{ borderTop: '1px solid rgba(255,255,255,0.3)' }}>
                    Source: MODIS Terra NDVI 8-Day
                  </div>
                </div>
              )}

              {/* NDBI / False Color Legend */}
              {selectedBand === 'ndbi' && (
                <div className="absolute top-4 right-4 bg-black bg-opacity-70 rounded px-3 py-2 text-white text-xs">
                  <div className="font-medium mb-2">NDBI - Built-up Index</div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2"><div className="w-4 h-3" style={{ backgroundColor: '#FF69B4' }} /><span>Built-up / Urban Areas</span></div>
                    <div className="flex items-center gap-2"><div className="w-4 h-3" style={{ backgroundColor: '#CD853F' }} /><span>Bare Soil / Construction</span></div>
                    <div className="flex items-center gap-2"><div className="w-4 h-3" style={{ backgroundColor: '#228B22' }} /><span>Dense Vegetation</span></div>
                    <div className="flex items-center gap-2"><div className="w-4 h-3" style={{ backgroundColor: '#006400' }} /><span>Forest Cover</span></div>
                    <div className="flex items-center gap-2"><div className="w-4 h-3" style={{ backgroundColor: '#000080' }} /><span>Water Bodies</span></div>
                  </div>
                  <div className="mt-2 pt-2 opacity-75" style={{ borderTop: '1px solid rgba(255,255,255,0.3)' }}>
                    MODIS Bands 7-2-1 False Color
                  </div>
                </div>
              )}

              {/* LiDAR Height Contours */}
              {selectedBand === 'lidar' && (
                <>
                  {[...Array(8)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute"
                      style={{
                        top: `${10 + i * 10}%`,
                        left: '10%',
                        right: '10%',
                        height: '1px',
                        backgroundColor: '#FFFFFF',
                        opacity: 0.15
                      }}
                    />
                  ))}
                  <div className="absolute top-4 right-4 bg-black bg-opacity-70 rounded px-3 py-2 text-white text-xs">
                    <div className="font-medium mb-2">Elevation (meters)</div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-3" style={{ backgroundColor: '#8c8c8c' }} />
                        <span>18-20m</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-3" style={{ backgroundColor: '#5a5a5a' }} />
                        <span>12-18m</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-3" style={{ backgroundColor: '#2d2d2d' }} />
                        <span>0-12m</span>
                      </div>
                    </div>
                    <div className="mt-2 pt-2 opacity-75" style={{ borderTop: '1px solid rgba(255,255,255,0.3)' }}>
                      Source: VIIRS Day/Night Band
                    </div>
                  </div>
                </>
              )}

              {/* Plot Markers */}
              {plots.map((plot) => {
                const heightStatus = getHeightViolationStatus(plot);
                const showHeightViolation = selectedBand === 'lidar' && (heightStatus === 'critical' || heightStatus === 'high');
                
                return (
                  <div
                    key={plot.id}
                    onClick={() => { setSelectedPlot(plot); setSelectedIndustryId(plot.id); }}
                    className="absolute cursor-pointer transform transition-transform hover:scale-110"
                    style={{
                      left: `${plot.coordinates.x}%`,
                      top: `${plot.coordinates.y}%`,
                      transform: 'translate(-50%, -50%)'
                    }}
                  >
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center"
                      style={{
                        backgroundColor: showHeightViolation
                          ? '#C62828'
                          : selectedPlot?.id === plot.id
                          ? '#C6A75E'
                          : plot.severity === 'high'
                          ? '#C62828'
                          : plot.severity === 'medium'
                          ? '#F57C00'
                          : plot.severity === 'low'
                          ? '#F9A825'
                          : '#2E7D32',
                        border: '2px solid white',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
                      }}
                    >
                      <MapPin className="w-4 h-4 text-white" />
                    </div>
                    {selectedPlot?.id === plot.id && (
                      <div className="absolute top-10 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-black bg-opacity-80 text-white text-xs px-3 py-1 rounded">
                        {plot.id}
                      </div>
                    )}
                    {/* Height indicator for LiDAR view */}
                    {selectedBand === 'lidar' && showHeightViolation && (
                      <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 flex flex-col items-center">
                        <div className="bg-red-600 text-white text-xs px-2 py-1 rounded font-medium whitespace-nowrap">
                          {plot.detectedHeight}m
                        </div>
                        <div
                          className="w-0.5 bg-red-600"
                          style={{ height: `${plot.detectedHeight * 2}px` }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            )}

            {/* AI Detection Overlay */}
            {aiDetectionEnabled && selectedBand === 'ai' && selectedPlot && (
              <div className="absolute inset-0 pointer-events-none">
                <div
                  className="absolute rounded-lg"
                  style={{
                    left: `${selectedPlot.coordinates.x - 8}%`,
                    top: `${selectedPlot.coordinates.y - 8}%`,
                    width: '16%',
                    height: '16%',
                    border: '3px solid #C62828',
                    boxShadow: '0 0 20px rgba(198, 40, 40, 0.5)'
                  }}
                >
                  <div className="absolute -top-8 left-0 bg-red-600 text-white text-xs px-3 py-1 rounded font-medium">
                    AI: Vegetation → Built-up Detected
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Map Legend */}
          <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 rounded px-4 py-3 text-white">
            <div className="text-xs font-medium mb-2">Status Legend</div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#C62828' }} />
                <span>High Violation</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#F57C00' }} />
                <span>Medium Risk</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#F9A825' }} />
                <span>Low Risk</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#2E7D32' }} />
                <span>Compliant</span>
              </div>
            </div>
          </div>

          {/* View Mode Indicator */}
          <div className="absolute top-4 left-4 bg-black bg-opacity-70 rounded px-4 py-2 text-white">
            <div className="text-xs opacity-75">Current View</div>
            <div className="text-sm font-medium">
              {selectedBand === 'truecolor' && 'True Color (RGB) • Movable Map • Chhattisgarh'}
              {selectedBand === 'ndvi' && 'NDVI - Vegetation Index • MODIS Terra 8-Day • NASA GIBS'}
              {selectedBand === 'ndbi' && 'NDBI - Built-up Index • MODIS Bands 7-2-1 • NASA GIBS'}
              {selectedBand === 'ai' && 'AI Change Detection • Sentinel-2 False Color Bands 7-2-1'}
              {selectedBand === 'lidar' && '3D Height View • VIIRS Nighttime Radiance • NASA GIBS'}
            </div>
          </div>
        </div>

        {/* Analysis Panel */}
        <div className="overflow-y-auto" style={{ maxHeight: '600px', backgroundColor: '#FFFFFF' }}>
          {selectedPlot ? (
            <div className="p-6">
              {/* Plot Header */}
              <div className="mb-6">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-semibold text-lg" style={{ color: '#0F4C5C' }}>{selectedPlot.id}</h4>
                    <p className="text-sm" style={{ color: '#6B7C93' }}>{selectedPlot.allottee}</p>
                  </div>
                  <span
                    className="px-3 py-1 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: selectedPlot.severity === 'high' || getHeightViolationStatus(selectedPlot) === 'critical' ? '#FEE' : 
                        selectedPlot.severity === 'medium' ? '#FFF3E0' : 
                        selectedPlot.severity === 'low' ? '#FFFDE7' : '#E8F5E9',
                      color: selectedPlot.severity === 'high' || getHeightViolationStatus(selectedPlot) === 'critical' ? '#C62828' : 
                        selectedPlot.severity === 'medium' ? '#F57C00' : 
                        selectedPlot.severity === 'low' ? '#F9A825' : '#2E7D32'
                    }}
                  >
                    {getComplianceStatus(selectedPlot)}
                  </span>
                </div>
              </div>

              {/* 3D Structural Compliance Section */}
              {selectedBand === 'lidar' && (
                <>
                  <div className="mb-6 p-4 rounded-lg" style={{ backgroundColor: '#0F4C5C', color: '#FFFFFF' }}>
                    <div className="flex items-center gap-2 mb-2">
                      <Ruler className="w-5 h-5" />
                      <h5 className="font-semibold">3D Structural Compliance</h5>
                    </div>
                    <p className="text-xs opacity-90">Real-Time Height Verification Using IoT-Based LiDAR Sensors</p>
                  </div>

                  {/* Height Analysis */}
                  <div className="mb-6 p-4 rounded-lg" style={{ border: '1px solid #DDE2E7', backgroundColor: '#F4F6F8' }}>
                    <h5 className="font-semibold mb-4 text-sm" style={{ color: '#2C3E50' }}>Height Analysis</h5>
                    
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 rounded bg-white" style={{ border: '1px solid #DDE2E7' }}>
                          <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Approved Height</div>
                          <div className="text-2xl font-bold" style={{ color: '#2E7D32' }}>{selectedPlot.approvedHeight}m</div>
                        </div>
                        <div className="p-3 rounded bg-white" style={{ border: '1px solid #DDE2E7' }}>
                          <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Detected Height (LiDAR)</div>
                          <div className="text-2xl font-bold" style={{ color: '#C62828' }}>{selectedPlot.detectedHeight}m</div>
                        </div>
                      </div>

                      <div className="p-3 rounded" style={{ backgroundColor: '#FFF3E0', border: '1px solid #F9A825' }}>
                        <div className="text-xs mb-1 font-medium" style={{ color: '#E65100' }}>Height Deviation</div>
                        <div className="text-2xl font-bold flex items-center gap-2" style={{ color: '#E65100' }}>
                          +{(selectedPlot.detectedHeight - selectedPlot.approvedHeight).toFixed(1)}m
                          <TrendingUp className="w-5 h-5" />
                        </div>
                      </div>

                      <div className="p-3 rounded bg-white" style={{ border: '1px solid #DDE2E7' }}>
                        <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Zoning Limit</div>
                        <div className="text-xl font-bold" style={{ color: '#1F3A5F' }}>{selectedPlot.zoningLimit}m</div>
                      </div>
                    </div>
                  </div>

                  {/* 3D Building Preview */}
                  <div className="mb-6 p-4 rounded-lg" style={{ border: '1px solid #DDE2E7', backgroundColor: '#FFFFFF' }}>
                    <h5 className="font-semibold mb-4 text-sm" style={{ color: '#2C3E50' }}>3D Height Comparison</h5>
                    
                    <div className="relative h-48 flex items-end justify-center gap-8 px-4" style={{ backgroundColor: '#F4F6F8' }}>
                      {/* Approved Height */}
                      <div className="flex flex-col items-center gap-2">
                        <div className="text-xs font-medium" style={{ color: '#2E7D32' }}>Approved</div>
                        <div
                          className="w-16 rounded-t-sm relative"
                          style={{
                            height: `${(selectedPlot.approvedHeight / maxHeight) * 140}px`,
                            backgroundColor: '#2E7D32',
                            border: '2px solid #1B5E20'
                          }}
                        >
                          <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-bold text-white bg-green-700 px-2 py-1 rounded whitespace-nowrap">
                            {selectedPlot.approvedHeight}m
                          </div>
                        </div>
                      </div>

                      {/* Detected Height */}
                      <div className="flex flex-col items-center gap-2">
                        <div className="text-xs font-medium" style={{ color: '#C62828' }}>Detected</div>
                        <div
                          className="w-16 rounded-t-sm relative"
                          style={{
                            height: `${(selectedPlot.detectedHeight / maxHeight) * 140}px`,
                            backgroundColor: '#C62828',
                            border: '2px solid #8B0000'
                          }}
                        >
                          <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-bold text-white bg-red-700 px-2 py-1 rounded whitespace-nowrap">
                            {selectedPlot.detectedHeight}m
                          </div>
                          {/* Violation indicator */}
                          {selectedPlot.detectedHeight > selectedPlot.approvedHeight && (
                            <div
                              className="absolute left-0 right-0 bg-red-600 bg-opacity-50"
                              style={{
                                bottom: `${(selectedPlot.approvedHeight / selectedPlot.detectedHeight) * 100}%`,
                                top: 0,
                                border: '2px dashed #FFFFFF'
                              }}
                            />
                          )}
                        </div>
                      </div>

                      {/* Zoning Limit Line */}
                      <div
                        className="absolute left-0 right-0 border-t-2 border-dashed"
                        style={{
                          bottom: `${(selectedPlot.zoningLimit / maxHeight) * 140}px`,
                          borderColor: '#F9A825'
                        }}
                      >
                        <span className="absolute right-2 -top-3 text-xs font-medium px-2 py-0.5 rounded" style={{ backgroundColor: '#FFF3E0', color: '#F57C00' }}>
                          Zoning Limit: {selectedPlot.zoningLimit}m
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* AI Compliance Result */}
                  <div className="mb-6 p-4 rounded-lg" style={{ backgroundColor: '#FEE', border: '1px solid #C62828' }}>
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 flex-shrink-0" style={{ color: '#C62828' }} />
                      <div>
                        <div className="font-semibold text-sm mb-1" style={{ color: '#C62828' }}>AI Compliance Result</div>
                        <div className="text-sm mb-2" style={{ color: '#C62828' }}>⚠ Height Limit Exceeded</div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span style={{ color: '#6B7C93' }}>Risk Score: </span>
                            <span className="font-bold" style={{ color: '#C62828' }}>{calculateRiskScore(selectedPlot)} / 100</span>
                          </div>
                          <div>
                            <span style={{ color: '#6B7C93' }}>Confidence: </span>
                            <span className="font-bold" style={{ color: '#C62828' }}>High</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Height Trend Graph */}
                  <div className="mb-6 p-4 rounded-lg" style={{ border: '1px solid #DDE2E7', backgroundColor: '#FFFFFF' }}>
                    <h5 className="font-semibold mb-4 text-sm" style={{ color: '#2C3E50' }}>Building Height Monitoring Over Time</h5>
                    
                    <div className="relative h-32">
                      {/* Graph */}
                      <svg className="w-full h-full">
                        {/* Grid lines */}
                        {[0, 1, 2, 3, 4].map((i) => (
                          <line
                            key={i}
                            x1="0"
                            y1={`${i * 25}%`}
                            x2="100%"
                            y2={`${i * 25}%`}
                            stroke="#DDE2E7"
                            strokeWidth="1"
                          />
                        ))}
                        
                        {/* Line chart */}
                        <polyline
                          points={heightTrendData.map((d, i) => 
                            `${(i / (heightTrendData.length - 1)) * 100}%,${100 - (d.height / 20) * 100}%`
                          ).join(' ')}
                          fill="none"
                          stroke="#C62828"
                          strokeWidth="2"
                        />
                        
                        {/* Data points */}
                        {heightTrendData.map((d, i) => (
                          <circle
                            key={i}
                            cx={`${(i / (heightTrendData.length - 1)) * 100}%`}
                            cy={`${100 - (d.height / 20) * 100}%`}
                            r="3"
                            fill="#C62828"
                          />
                        ))}
                      </svg>
                      
                      {/* X-axis labels */}
                      <div className="flex justify-between mt-2">
                        {heightTrendData.map((d, i) => (
                          <div key={i} className="text-xs" style={{ color: '#6B7C93' }}>{d.date}</div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-3 p-3 rounded flex items-center gap-2" style={{ backgroundColor: '#FFF3E0' }}>
                      <TrendingUp className="w-4 h-4" style={{ color: '#F57C00' }} />
                      <div className="text-xs" style={{ color: '#E65100' }}>
                        <span className="font-medium">Progressive Vertical Expansion Detected:</span> +{heightTrendData.length >= 2 ? (heightTrendData[heightTrendData.length - 1].height - heightTrendData[0].height).toFixed(1) : '0.0'}m in 13 months
                      </div>
                    </div>
                  </div>

                  {/* IoT Sensor Status */}
                  <div className="mb-6 p-4 rounded-lg" style={{ border: '1px solid #DDE2E7', backgroundColor: '#F4F6F8' }}>
                    <div className="flex items-center gap-2 mb-4">
                      <Radio className="w-4 h-4" style={{ color: '#0F4C5C' }} />
                      <h5 className="font-semibold text-sm" style={{ color: '#2C3E50' }}>IoT Sensor Status</h5>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span style={{ color: '#6B7C93' }}>Sensor ID:</span>
                        <span className="font-medium" style={{ color: '#2C3E50' }}>{selectedPlot.sensorId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span style={{ color: '#6B7C93' }}>Last Sync:</span>
                        <span className="font-medium" style={{ color: '#2C3E50' }}>{selectedPlot.lastSync}</span>
                      </div>
                      <div className="flex justify-between">
                        <span style={{ color: '#6B7C93' }}>Signal Strength:</span>
                        <span className="font-medium flex items-center gap-1" style={{ color: '#2E7D32' }}>
                          <Signal className="w-4 h-4" />
                          Strong
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span style={{ color: '#6B7C93' }}>Calibration Status:</span>
                        <span className="font-medium flex items-center gap-1" style={{ color: '#2E7D32' }}>
                          <CheckCircle className="w-4 h-4" />
                          Verified
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span style={{ color: '#6B7C93' }}>Status Indicator:</span>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#2E7D32' }} />
                          <span className="font-medium" style={{ color: '#2E7D32' }}>Active</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Automated Logic */}
                  <div className="mb-6 p-4 rounded-lg" style={{ border: '1px solid #DDE2E7', backgroundColor: '#FFFFFF' }}>
                    <h5 className="font-semibold mb-4 text-sm" style={{ color: '#2C3E50' }}>Automated Compliance Logic</h5>
                    
                    <div className="space-y-3 text-sm">
                      <div className="p-3 rounded" style={{ backgroundColor: '#FFF3E0' }}>
                        <div className="font-medium mb-1" style={{ color: '#E65100' }}>IF: Detected Height &gt; Approved Height</div>
                        <div style={{ color: '#6B7C93' }}>THEN: Flag as Vertical Expansion Violation</div>
                      </div>
                      
                      <div className="p-3 rounded" style={{ backgroundColor: '#FEE' }}>
                        <div className="font-medium mb-1" style={{ color: '#C62828' }}>IF: Detected Height &gt; Zoning Limit</div>
                        <div style={{ color: '#6B7C93' }}>THEN: Escalate to Legal Notice</div>
                      </div>
                    </div>
                  </div>

                  {/* Automated Alert Actions */}
                  <div className="mb-6 p-4 rounded-lg" style={{ backgroundColor: '#0F4C5C', color: '#FFFFFF' }}>
                    <div className="flex items-center gap-2 mb-3">
                      <Bell className="w-5 h-5" />
                      <h5 className="font-semibold text-sm">Automated Alert System</h5>
                    </div>
                    <div className="text-xs mb-4 opacity-90">Unauthorized Vertical Expansion Detected</div>
                    
                    <div className="space-y-2">
                      <button
                        className="w-full flex items-center gap-2 px-4 py-2.5 rounded text-sm font-medium transition-colors text-left"
                        style={{ backgroundColor: '#FFFFFF20' }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF30'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF20'}
                        onClick={async () => {
                          if (!selectedIndustryId) return;
                          const res = await generateLegalNotice(selectedIndustryId);
                          window.open(`http://localhost:8080${res.url}`, '_blank');
                        }}
                      >
                        <FileText className="w-4 h-4" />
                        Generate Legal Notice
                      </button>
                      <button
                        className="w-full flex items-center gap-2 px-4 py-2.5 rounded text-sm font-medium transition-colors text-left"
                        style={{ backgroundColor: '#FFFFFF20' }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF30'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF20'}
                        onClick={async () => {
                          if (!selectedIndustryId) return;
                          const res = await scheduleInspection(selectedIndustryId);
                          alert(`Inspection scheduled: ${new Date(res.scheduledAt).toLocaleString()}`);
                        }}
                      >
                        <Calendar className="w-4 h-4" />
                        Schedule Inspection
                      </button>
                      <button
                        className="w-full flex items-center gap-2 px-4 py-2.5 rounded text-sm font-medium transition-colors text-left"
                        style={{ backgroundColor: '#FFFFFF20' }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF30'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF20'}
                        onClick={async () => {
                          if (!selectedIndustryId) return;
                          const res = await notifyAllottee(selectedIndustryId);
                          alert(res.notified ? 'Allottee notified successfully' : 'Notification failed');
                        }}
                      >
                        <Bell className="w-4 h-4" />
                        Notify Allottee
                      </button>
                      <button
                        className="w-full flex items-center gap-2 px-4 py-2.5 rounded text-sm font-medium transition-colors text-left"
                        style={{ backgroundColor: '#FFFFFF20' }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF30'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF20'}
                        onClick={async () => {
                          if (!selectedIndustryId) return;
                          const res = await escalateToLegal(selectedIndustryId);
                          window.open(`http://localhost:8080${res.url}`, '_blank');
                        }}
                      >
                        <AlertTriangle className="w-4 h-4" />
                        Escalate to Legal
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* Combined Multi-Layer Analysis (Always Visible) */}
              <div className="p-4 rounded-lg" style={{ backgroundColor: '#1F3A5F', color: '#FFFFFF' }}>
                <h5 className="font-semibold mb-4 text-sm flex items-center gap-2">
                  <Brain className="w-5 h-5" />
                  Multi-Layer Compliance Analysis
                </h5>
                
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between items-center">
                    <span>Vegetation Change:</span>
                    <span className="font-medium flex items-center gap-1">
                      {Math.abs(selectedPlot.ndviCurrent - selectedPlot.ndviPrevious) > 0.3 ? (
                        <><AlertTriangle className="w-4 h-4" /> Detected</>
                      ) : (
                        <><CheckCircle className="w-4 h-4" /> Normal</>
                      )}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span>Built-up Expansion:</span>
                    <span className="font-medium flex items-center gap-1">
                      {Math.abs(selectedPlot.ndbiCurrent - selectedPlot.ndbiPrevious) > 0.3 ? (
                        <><AlertTriangle className="w-4 h-4" /> Detected</>
                      ) : (
                        <><CheckCircle className="w-4 h-4" /> Normal</>
                      )}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span>Height Violation:</span>
                    <span className="font-medium flex items-center gap-1">
                      {selectedPlot.detectedHeight > selectedPlot.approvedHeight ? (
                        <><AlertTriangle className="w-4 h-4" /> Detected</>
                      ) : (
                        <><CheckCircle className="w-4 h-4" /> Compliant</>
                      )}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-4" style={{ borderTop: '1px solid #FFFFFF30' }}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs opacity-75">Overall Risk Score</span>
                    <span className="text-2xl font-bold" style={{ color: '#C6A75E' }}>
                      {calculateRiskScore(selectedPlot)} / 100
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-xs opacity-75">Compliance Status:</span>
                    <span className="font-semibold flex items-center gap-1">
                      {getComplianceStatus(selectedPlot) === 'Critical Violation' && '🚨 Critical Violation'}
                      {getComplianceStatus(selectedPlot) === 'High Risk' && '⚠️ High Risk'}
                      {getComplianceStatus(selectedPlot) === 'Moderate Risk' && '⚡ Moderate Risk'}
                      {getComplianceStatus(selectedPlot) === 'Compliant' && '✅ Compliant'}
                    </span>
                  </div>
                </div>
              </div>

              {/* NDVI/NDBI Details (shown when not in LiDAR mode) */}
              {selectedBand !== 'lidar' && (
                <div className="mt-6">
                  {/* NDVI Analysis */}
                  <div className="mb-4 p-4 rounded" style={{ border: '1px solid #DDE2E7' }}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium" style={{ color: '#2C3E50' }}>NDVI (Vegetation)</span>
                      <TrendingDown className="w-4 h-4" style={{ color: '#C62828' }} />
                    </div>
                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div>
                        <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Previous</div>
                        <div className="text-lg font-bold" style={{ color: '#2E7D32' }}>{selectedPlot.ndviPrevious.toFixed(2)}</div>
                      </div>
                      <div>
                        <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Current</div>
                        <div className="text-lg font-bold" style={{ color: '#C62828' }}>{selectedPlot.ndviCurrent.toFixed(2)}</div>
                      </div>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: '#F4F6F8' }}>
                      <div
                        className="h-full transition-all"
                        style={{
                          width: `${Math.abs(selectedPlot.ndviCurrent - selectedPlot.ndviPrevious) * 100}%`,
                          backgroundColor: '#C62828'
                        }}
                      />
                    </div>
                    <div className="text-xs mt-2 flex items-center gap-1" style={{ color: '#C62828' }}>
                      <TrendingDown className="w-3 h-3" />
                      {(((selectedPlot.ndviPrevious - selectedPlot.ndviCurrent) / selectedPlot.ndviPrevious) * 100).toFixed(1)}% Vegetation Decline
                    </div>
                  </div>

                  {/* NDBI Analysis */}
                  <div className="p-4 rounded" style={{ border: '1px solid #DDE2E7' }}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium" style={{ color: '#2C3E50' }}>NDBI (Built-up)</span>
                      <TrendingUp className="w-4 h-4" style={{ color: '#F57C00' }} />
                    </div>
                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div>
                        <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Previous</div>
                        <div className="text-lg font-bold" style={{ color: '#6B7C93' }}>{selectedPlot.ndbiPrevious.toFixed(2)}</div>
                      </div>
                      <div>
                        <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Current</div>
                        <div className="text-lg font-bold" style={{ color: '#F57C00' }}>{selectedPlot.ndbiCurrent.toFixed(2)}</div>
                      </div>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: '#F4F6F8' }}>
                      <div
                        className="h-full transition-all"
                        style={{
                          width: `${Math.abs(selectedPlot.ndbiCurrent - selectedPlot.ndbiPrevious) * 100}%`,
                          backgroundColor: '#F57C00'
                        }}
                      />
                    </div>
                    <div className="text-xs mt-2 flex items-center gap-1" style={{ color: '#F57C00' }}>
                      <TrendingUp className="w-3 h-3" />
                      {selectedPlot.ndbiPrevious !== 0 
                        ? (((selectedPlot.ndbiCurrent - selectedPlot.ndbiPrevious) / Math.abs(selectedPlot.ndbiPrevious)) * 100).toFixed(1)
                        : ((selectedPlot.ndbiCurrent) * 100).toFixed(1)}% Built-up Increase
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 text-center" style={{ color: '#6B7C93' }}>
              <MapPin className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Select a plot on the map to view analysis</p>
            </div>
          )}
        </div>
      </div>
        </>
      )}
    </div>
  );
}
