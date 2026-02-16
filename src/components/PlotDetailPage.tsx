import { useEffect, useState } from 'react';
import { ArrowLeft, Download, FileText, Calendar, AlertTriangle, CheckCircle, XCircle, LogOut, Settings, User } from 'lucide-react';
import PlotImageComparison from './PlotImageComparison';
import { fetchIndustries, type Industry } from '../api/industries';
import csidcLogo from 'figma:asset/ffa8c1ead3f4fef010b0bf27deab0aa98c2711aa.png';

interface PlotDetailPageProps {
  plotId: string;
  onNavigate: (page: 'dashboard' | 'violations' | 'reports' | 'industrial-areas' | 'settings') => void;
  onLogout: () => void;
}

type SeverityLevel = 'high' | 'medium' | 'low' | 'none';
type SeverityLabel = 'High' | 'Medium' | 'Low' | 'None';

interface PlotMeta {
  industrialArea: string;
  detectionDate: string;
  lastInspectionDate: string;
  leasePaymentStatus: string;
  waterChargesStatus: string;
  industryStatus: string;
}

interface PlotDetailData {
  id: string;
  allottee: string;
  industrialArea: string;
  approvedArea: number;
  detectedArea: number;
  deviation: number;
  violationType: string;
  severityLevel: SeverityLevel;
  severityLabel: SeverityLabel;
  detectionDate: string;
  lastInspectionDate: string;
  leasePaymentStatus: string;
  waterChargesStatus: string;
  industryStatus: string;
  lat: number;
  lon: number;
  coordinates: string;
}

const plotMetaById: Record<string, PlotMeta> = {
  'NRPL-007': {
    industrialArea: 'Siltara Industrial Area',
    detectionDate: '2026-02-12',
    lastInspectionDate: '2025-12-15',
    leasePaymentStatus: 'Paid',
    waterChargesStatus: 'Paid',
    industryStatus: 'Running'
  },
  'NRPL-004': {
    industrialArea: 'Borai Industrial Area',
    detectionDate: '2026-02-11',
    lastInspectionDate: '2025-12-18',
    leasePaymentStatus: 'Paid',
    waterChargesStatus: 'Paid',
    industryStatus: 'Running'
  },
  'NRPL-001': {
    industrialArea: 'Sector 3, Industrial Area',
    detectionDate: '2026-02-10',
    lastInspectionDate: '2025-12-20',
    leasePaymentStatus: 'Paid',
    waterChargesStatus: 'Paid',
    industryStatus: 'Running'
  },
  'NRPL-008': {
    industrialArea: 'Borai Bypass Industrial Zone',
    detectionDate: '2026-02-09',
    lastInspectionDate: '2025-12-22',
    leasePaymentStatus: 'Paid',
    waterChargesStatus: 'Paid',
    industryStatus: 'Running'
  },
  'NRPL-002': {
    industrialArea: 'Phase 2, Urla Industrial Complex',
    detectionDate: '2026-02-08',
    lastInspectionDate: '2025-12-25',
    leasePaymentStatus: 'Paid',
    waterChargesStatus: 'Paid',
    industryStatus: 'Running'
  },
  'NRPL-010': {
    industrialArea: 'Mandir Hasaud Industrial Area',
    detectionDate: '2026-02-07',
    lastInspectionDate: '2025-12-27',
    leasePaymentStatus: 'Paid',
    waterChargesStatus: 'Paid',
    industryStatus: 'Running'
  }
};

const fallbackIndustryById: Record<string, Industry> = {
  'NRPL-001': {
    id: 'NRPL-001',
    name: 'Bhilai Steel Manufacturing Ltd.',
    allottee: 'Bhilai Steel Manufacturing Ltd.',
    approvedArea: 25000,
    detectedArea: 28500,
    violationType: 'Unauthorized Extension',
    severity: 'medium',
    lat: 21.2514,
    lon: 81.6296,
    ndviPrevious: 0.42,
    ndviCurrent: 0.28,
    ndbiPrevious: -0.05,
    ndbiCurrent: 0.32,
    approvedHeight: 15,
    detectedHeight: 18.2,
    zoningLimit: 18,
    lastSync: '12 Feb 2026 - 09:42 AM'
  },
  'NRPL-002': {
    id: 'NRPL-002',
    name: 'Chhattisgarh Pharma Industries',
    allottee: 'Chhattisgarh Pharma Industries',
    approvedArea: 15000,
    detectedArea: 15800,
    violationType: 'Minor Deviation',
    severity: 'low',
    lat: 21.2379,
    lon: 81.6093,
    ndviPrevious: 0.48,
    ndviCurrent: 0.35,
    ndbiPrevious: 0.05,
    ndbiCurrent: 0.18,
    approvedHeight: 12,
    detectedHeight: 12.5,
    zoningLimit: 15,
    lastSync: '12 Feb 2026 - 09:40 AM'
  },
  'NRPL-003': {
    id: 'NRPL-003',
    name: 'TechCG Electronics Pvt. Ltd.',
    allottee: 'TechCG Electronics Pvt. Ltd.',
    approvedArea: 12000,
    detectedArea: 12100,
    violationType: 'None',
    severity: 'none',
    lat: 21.1458,
    lon: 81.7450,
    ndviPrevious: 0.65,
    ndviCurrent: 0.52,
    ndbiPrevious: -0.15,
    ndbiCurrent: -0.08,
    approvedHeight: 10,
    detectedHeight: 9.8,
    zoningLimit: 12,
    lastSync: '12 Feb 2026 - 09:38 AM'
  },
  'NRPL-004': {
    id: 'NRPL-004',
    name: 'Mahadev Textile Mills',
    allottee: 'Mahadev Textile Mills',
    approvedArea: 18000,
    detectedArea: 22400,
    violationType: 'Encroachment + Vertical Expansion',
    severity: 'high',
    lat: 21.1894,
    lon: 81.2849,
    ndviPrevious: 0.38,
    ndviCurrent: 0.24,
    ndbiPrevious: 0.10,
    ndbiCurrent: 0.48,
    approvedHeight: 12,
    detectedHeight: 17.5,
    zoningLimit: 15,
    lastSync: '12 Feb 2026 - 09:36 AM'
  },
  'NRPL-005': {
    id: 'NRPL-005',
    name: 'Agro Foods Processing Ltd.',
    allottee: 'Agro Foods Processing Ltd.',
    approvedArea: 10000,
    detectedArea: 10200,
    violationType: 'None',
    severity: 'none',
    lat: 21.2644,
    lon: 81.5454,
    ndviPrevious: 0.58,
    ndviCurrent: 0.42,
    ndbiPrevious: -0.10,
    ndbiCurrent: 0.02,
    approvedHeight: 10,
    detectedHeight: 10.1,
    zoningLimit: 12,
    lastSync: '12 Feb 2026 - 09:35 AM'
  },
  'NRPL-006': {
    id: 'NRPL-006',
    name: 'InfoTech Solutions Hub',
    allottee: 'InfoTech Solutions Hub',
    approvedArea: 8000,
    detectedArea: 8000,
    violationType: 'None',
    severity: 'none',
    lat: 21.1300,
    lon: 81.7600,
    ndviPrevious: 0.72,
    ndviCurrent: 0.58,
    ndbiPrevious: -0.20,
    ndbiCurrent: -0.12,
    approvedHeight: 8,
    detectedHeight: 7.8,
    zoningLimit: 10,
    lastSync: '12 Feb 2026 - 09:34 AM'
  },
  'NRPL-007': {
    id: 'NRPL-007',
    name: 'ChemTech Industries Pvt. Ltd.',
    allottee: 'ChemTech Industries Pvt. Ltd.',
    approvedArea: 22000,
    detectedArea: 27500,
    violationType: 'Horizontal + Vertical Expansion',
    severity: 'high',
    lat: 21.1780,
    lon: 81.5850,
    ndviPrevious: 0.32,
    ndviCurrent: 0.18,
    ndbiPrevious: 0.15,
    ndbiCurrent: 0.58,
    approvedHeight: 14,
    detectedHeight: 20.5,
    zoningLimit: 16,
    lastSync: '12 Feb 2026 - 09:32 AM'
  },
  'NRPL-008': {
    id: 'NRPL-008',
    name: 'AutoParts Manufacturing Co.',
    allottee: 'AutoParts Manufacturing Co.',
    approvedArea: 16000,
    detectedArea: 17200,
    violationType: 'Minor Deviation',
    severity: 'medium',
    lat: 21.1650,
    lon: 81.3100,
    ndviPrevious: 0.45,
    ndviCurrent: 0.31,
    ndbiPrevious: 0.08,
    ndbiCurrent: 0.25,
    approvedHeight: 12,
    detectedHeight: 13.5,
    zoningLimit: 15,
    lastSync: '12 Feb 2026 - 09:30 AM'
  },
  'NRPL-009': {
    id: 'NRPL-009',
    name: 'Green Energy Solutions',
    allottee: 'Green Energy Solutions',
    approvedArea: 20000,
    detectedArea: 20100,
    violationType: 'None',
    severity: 'none',
    lat: 21.2100,
    lon: 81.6800,
    ndviPrevious: 0.62,
    ndviCurrent: 0.48,
    ndbiPrevious: -0.12,
    ndbiCurrent: -0.02,
    approvedHeight: 14,
    detectedHeight: 13.8,
    zoningLimit: 16,
    lastSync: '12 Feb 2026 - 09:28 AM'
  },
  'NRPL-010': {
    id: 'NRPL-010',
    name: 'Precision Tools & Dies Ltd.',
    allottee: 'Precision Tools & Dies Ltd.',
    approvedArea: 14000,
    detectedArea: 14500,
    violationType: 'Minor Deviation',
    severity: 'low',
    lat: 21.1950,
    lon: 81.5200,
    ndviPrevious: 0.52,
    ndviCurrent: 0.38,
    ndbiPrevious: -0.02,
    ndbiCurrent: 0.12,
    approvedHeight: 11,
    detectedHeight: 11.4,
    zoningLimit: 14,
    lastSync: '12 Feb 2026 - 09:26 AM'
  }
};

const normalizeSeverity = (value?: string): SeverityLevel => {
  if (!value) return 'low';
  const v = value.toLowerCase();
  if (v === 'high' || v === 'medium' || v === 'low' || v === 'none') return v as SeverityLevel;
  return 'low';
};

const severityLabelFor = (level: SeverityLevel): SeverityLabel => {
  switch (level) {
    case 'high': return 'High';
    case 'medium': return 'Medium';
    case 'low': return 'Low';
    default: return 'None';
  }
};

const buildPlotData = (plotId: string, industry?: Industry): PlotDetailData => {
  const meta = plotMetaById[plotId] || {
    industrialArea: 'Industrial Area',
    detectionDate: '2026-02-12',
    lastInspectionDate: '2025-12-15',
    leasePaymentStatus: 'Paid',
    waterChargesStatus: 'Paid',
    industryStatus: 'Running'
  };
  const fallback = fallbackIndustryById[plotId];
  const approvedArea = industry?.approvedArea ?? fallback?.approvedArea ?? 0;
  const detectedArea = industry?.detectedArea ?? fallback?.detectedArea ?? approvedArea;
  const deviation = Math.max(0, detectedArea - approvedArea);
  const severityLevel = normalizeSeverity(industry?.severity || fallback?.severity);
  const severityLabel = severityLabelFor(severityLevel);
  const allottee = industry?.allottee || fallback?.allottee || 'Unknown Industry';
  const violationType = industry?.violationType || fallback?.violationType || 'Deviation';
  const lat = industry?.lat ?? fallback?.lat ?? 21.1780;
  const lon = industry?.lon ?? fallback?.lon ?? 81.5850;
  const coordinates = `${lat.toFixed(4)}° N, ${lon.toFixed(4)}° E`;

  return {
    id: plotId,
    allottee,
    industrialArea: meta.industrialArea,
    approvedArea,
    detectedArea,
    deviation,
    violationType,
    severityLevel,
    severityLabel,
    detectionDate: meta.detectionDate,
    lastInspectionDate: meta.lastInspectionDate,
    leasePaymentStatus: meta.leasePaymentStatus,
    waterChargesStatus: meta.waterChargesStatus,
    industryStatus: meta.industryStatus,
    lat,
    lon,
    coordinates
  };
};

export default function PlotDetailPage({ plotId, onNavigate, onLogout }: PlotDetailPageProps) {
  const [activeNav, setActiveNav] = useState('violations');
  const [plotData, setPlotData] = useState<PlotDetailData>(() => buildPlotData(plotId));

  const handleNavClick = (nav: string) => {
    setActiveNav(nav);
    if (nav === 'dashboard') {
      onNavigate('dashboard');
    } else if (nav === 'violations') {
      onNavigate('violations');
    } else if (nav === 'reports') {
      onNavigate('reports');
    } else if (nav === 'industrial-areas') {
      onNavigate('industrial-areas');
    } else if (nav === 'settings') {
      onNavigate('settings');
    }
  };

  useEffect(() => {
    setPlotData(buildPlotData(plotId));
    let active = true;
    async function load() {
      try {
        const items = await fetchIndustries();
        if (!active) return;
        const match = items.find(item => item.id === plotId);
        if (match) setPlotData(buildPlotData(plotId, match));
      } catch {
        if (active) setPlotData(buildPlotData(plotId));
      }
    }
    load();
    return () => { active = false; };
  }, [plotId]);

  const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
  const approvedRect = { x: 25, y: 25, width: 50, height: 50 };
  const deviationRatio = plotData.approvedArea > 0 ? plotData.deviation / plotData.approvedArea : 0;
  const overlayScale = clamp(1 + Math.max(0, deviationRatio), 1, 1.3);
  const detectedWidth = approvedRect.width * overlayScale;
  const detectedHeight = approvedRect.height * overlayScale;
  const detectedX = clamp(approvedRect.x - (detectedWidth - approvedRect.width) / 2, 0, 100 - detectedWidth);
  const detectedY = clamp(approvedRect.y - (detectedHeight - approvedRect.height) / 2, 0, 100 - detectedHeight);
  const approvedRight = approvedRect.x + approvedRect.width;
  const approvedBottom = approvedRect.y + approvedRect.height;
  const detectedRight = detectedX + detectedWidth;
  const detectedBottom = detectedY + detectedHeight;
  const rightExtension = Math.max(0, detectedRight - approvedRight);
  const leftExtension = Math.max(0, approvedRect.x - detectedX);
  const topExtension = Math.max(0, approvedRect.y - detectedY);
  const bottomExtension = Math.max(0, detectedBottom - approvedBottom);
  const hasDeviation = plotData.deviation > 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Government Header Bar */}
      <div className="bg-[#0B3C5D] text-white py-2 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-sm">
          <div className="flex items-center gap-6">
            <span>Government of Chhattisgarh</span>
            <span className="text-gray-300">|</span>
            <span>CSIDC Monitoring Portal</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-300">Officer: Rajesh Kumar</span>
            <span className="text-gray-300">|</span>
            <span className="text-[#FF9933]">Regional Officer</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-3 py-4">
                <div className="w-10 h-10 bg-[#0B3C5D] rounded flex items-center justify-center">
                  <span className="text-white font-bold text-sm">CSIDC</span>
                </div>
                <div>
                  <div className="font-semibold text-gray-900">CSIDC Admin</div>
                  <div className="text-xs text-gray-600">Plot Details</div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleNavClick('dashboard')}
                  className={`px-4 py-2 rounded font-medium text-sm transition-colors ${
                    activeNav === 'dashboard'
                      ? 'bg-[#0B3C5D] text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => handleNavClick('violations')}
                  className={`px-4 py-2 rounded font-medium text-sm transition-colors ${
                    activeNav === 'violations'
                      ? 'bg-[#0B3C5D] text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Violations
                </button>
                <button
                  onClick={() => handleNavClick('reports')}
                  className={`px-4 py-2 rounded font-medium text-sm transition-colors ${
                    activeNav === 'reports'
                      ? 'bg-[#0B3C5D] text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Reports
                </button>
                <button
                  onClick={() => handleNavClick('industrial-areas')}
                  className={`px-4 py-2 rounded font-medium text-sm transition-colors ${
                    activeNav === 'industrial-areas'
                      ? 'bg-[#0B3C5D] text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Industrial Areas
                </button>
                <button
                  onClick={() => handleNavClick('settings')}
                  className={`px-4 py-2 rounded font-medium text-sm transition-colors ${
                    activeNav === 'settings'
                      ? 'bg-[#0B3C5D] text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Settings
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded transition-colors">
                <Settings className="w-5 h-5" />
              </button>
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded transition-colors">
                <User className="w-5 h-5" />
              </button>
              <button
                onClick={onLogout}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="text-sm">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Back Button */}
        <button
          onClick={() => onNavigate('violations')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm font-medium">Back to Violations</span>
        </button>

        {/* Plot Header */}
        <div className="bg-white rounded border border-gray-200 p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{plotData.id}</h1>
              <p className="text-gray-600">{plotData.allottee}</p>
              <p className="text-sm text-gray-500 mt-1">{plotData.industrialArea}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-red-50 border border-red-200 text-red-600 font-medium">
                <AlertTriangle className="w-4 h-4" />
                {plotData.severityLabel} Severity
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 bg-gray-50 rounded">
              <div className="text-xs text-gray-600 mb-1">Approved Area</div>
              <div className="text-xl font-bold text-gray-900">{plotData.approvedArea.toLocaleString()}</div>
              <div className="text-xs text-gray-500">square meters</div>
            </div>
            <div className="p-4 bg-gray-50 rounded">
              <div className="text-xs text-gray-600 mb-1">Detected Area</div>
              <div className="text-xl font-bold text-gray-900">{plotData.detectedArea.toLocaleString()}</div>
              <div className="text-xs text-gray-500">square meters</div>
            </div>
            <div className="p-4 bg-red-50 rounded border border-red-200">
              <div className="text-xs text-red-600 mb-1">Deviation</div>
              <div className="text-xl font-bold text-red-600">+{plotData.deviation.toLocaleString()}</div>
              <div className="text-xs text-red-500">
                {((plotData.deviation / plotData.approvedArea) * 100).toFixed(1)}% over approved
              </div>
            </div>
            <div className="p-4 bg-gray-50 rounded">
              <div className="text-xs text-gray-600 mb-1">Coordinates</div>
              <div className="text-sm font-medium text-gray-900">{plotData.coordinates}</div>
            </div>
          </div>
        </div>

        {/* Imagery Comparison - New Component */}
        <div className="mb-6">
          <PlotImageComparison
            plotId={plotData.id}
            showDifferences={true}
            coordinates={{ lat: plotData.lat, lon: plotData.lon }}
            approvedArea={plotData.approvedArea}
            detectedArea={plotData.detectedArea}
            violationType={plotData.violationType}
            severity={plotData.severityLevel}
          />
        </div>

        {/* Imagery Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Reference Map */}
          <div className="bg-white rounded border border-gray-200 overflow-hidden">
            <div className="border-b border-gray-200 px-4 py-3 bg-gray-50">
              <h3 className="font-semibold text-gray-900">Reference Allotment Map</h3>
              <p className="text-xs text-gray-600 mt-0.5">Approved boundary (Last updated: Jan 2024)</p>
            </div>
            <div className="relative bg-gradient-to-br from-blue-50 to-green-50" style={{ height: '400px' }}>
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
                {/* Grid */}
                {Array.from({ length: 10 }).map((_, i) => (
                  <g key={i}>
                    <line x1="0" y1={i * 10} x2="100" y2={i * 10} stroke="#cbd5e1" strokeWidth="0.3" />
                    <line x1={i * 10} y1="0" x2={i * 10} y2="100" stroke="#cbd5e1" strokeWidth="0.3" />
                  </g>
                ))}
                
                {/* Approved boundary */}
                <rect
                  x="25"
                  y="25"
                  width="50"
                  height="50"
                  fill="transparent"
                  stroke="#0B3C5D"
                  strokeWidth="1"
                  strokeDasharray="2,2"
                />
                <rect
                  x="25"
                  y="25"
                  width="50"
                  height="50"
                  fill="#0B3C5D"
                  opacity="0.1"
                />
                
                {/* Labels */}
                <text x="50" y="50" textAnchor="middle" className="text-[4px] fill-gray-700 font-medium">
                  Approved Area
                </text>
                <text x="50" y="55" textAnchor="middle" className="text-[3px] fill-gray-600">
                  {plotData.approvedArea.toLocaleString()} sq.m
                </text>
              </svg>
              
              <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded text-xs">
                <div className="font-medium text-gray-900">Approved Boundary</div>
              </div>
            </div>
          </div>

          {/* Satellite Image */}
          <div className="bg-white rounded border border-gray-200 overflow-hidden">
            <div className="border-b border-gray-200 px-4 py-3 bg-gray-50">
              <h3 className="font-semibold text-gray-900">Latest Satellite Image</h3>
              <p className="text-xs text-gray-600 mt-0.5">Captured: {new Date().toLocaleDateString()}</p>
            </div>
            <div className="relative bg-gradient-to-br from-gray-700 via-gray-600 to-gray-700" style={{ height: '400px' }}>
              {/* Simulated satellite view */}
              <div className="absolute inset-0 opacity-30">
                {Array.from({ length: 100 }).map((_, i) => (
                  <div
                    key={i}
                    className="absolute bg-gray-500 rounded-full"
                    style={{
                      left: `${Math.random() * 100}%`,
                      top: `${Math.random() * 100}%`,
                      width: `${Math.random() * 2 + 1}px`,
                      height: `${Math.random() * 2 + 1}px`,
                    }}
                  />
                ))}
              </div>
              
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
                {/* Detected boundary (larger) */}
                <rect
                  x="24"
                  y="24"
                  width="54"
                  height="54"
                  fill="transparent"
                  stroke="#C0392B"
                  strokeWidth="1.5"
                />
                <rect
                  x="24"
                  y="24"
                  width="54"
                  height="54"
                  fill="#C0392B"
                  opacity="0.2"
                />

                {/* Approved boundary overlay (dashed) */}
                <rect
                  x="25"
                  y="25"
                  width="50"
                  height="50"
                  fill="transparent"
                  stroke="#FFFFFF"
                  strokeWidth="0.8"
                  strokeDasharray="2,2"
                  opacity="0.6"
                />
              </svg>
              
              <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded text-xs">
                <div className="font-medium text-gray-900">Detected Area</div>
              </div>
              
              <div className="absolute bottom-3 left-3 bg-red-600/90 backdrop-blur-sm px-3 py-1.5 rounded text-xs text-white">
                <div className="font-medium">Violation Detected: +{plotData.deviation} sq.m</div>
              </div>
            </div>
          </div>
        </div>

        {/* Superimposed Comparison */}
        <div className="bg-white rounded border border-gray-200 overflow-hidden mb-6">
          <div className="border-b border-gray-200 px-4 py-3 bg-gray-50">
            <h3 className="font-semibold text-gray-900">Superimposed Comparison View</h3>
            <p className="text-xs text-gray-600 mt-0.5">Red overlay indicates deviation zones</p>
          </div>
          <div className="relative bg-gray-100" style={{ height: '400px' }}>
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
              {/* Grid background */}
              {Array.from({ length: 20 }).map((_, i) => (
                <g key={i}>
                  <line x1="0" y1={i * 5} x2="100" y2={i * 5} stroke="#e2e8f0" strokeWidth="0.2" />
                  <line x1={i * 5} y1="0" x2={i * 5} y2="100" stroke="#e2e8f0" strokeWidth="0.2" />
                </g>
              ))}

              {/* Approved boundary (green) */}
              <rect
                x={approvedRect.x}
                y={approvedRect.y}
                width={approvedRect.width}
                height={approvedRect.height}
                fill="#27AE60"
                opacity="0.15"
                stroke="#27AE60"
                strokeWidth="1"
                strokeDasharray="2,2"
              />

              {/* Detected boundary (full) */}
              <rect
                x={detectedX}
                y={detectedY}
                width={detectedWidth}
                height={detectedHeight}
                fill="transparent"
                stroke="#0B3C5D"
                strokeWidth="1"
              />

              {/* Deviation zones (red overlay) */}
              {hasDeviation && rightExtension > 0 && (
                <rect x={approvedRight} y={approvedRect.y} width={rightExtension} height={approvedRect.height} fill="#C0392B" opacity="0.4" />
              )}
              {hasDeviation && leftExtension > 0 && (
                <rect x={detectedX} y={approvedRect.y} width={leftExtension} height={approvedRect.height} fill="#C0392B" opacity="0.4" />
              )}
              {hasDeviation && topExtension > 0 && (
                <rect x={approvedRect.x} y={detectedY} width={approvedRect.width} height={topExtension} fill="#C0392B" opacity="0.4" />
              )}
              {hasDeviation && bottomExtension > 0 && (
                <rect x={approvedRect.x} y={approvedBottom} width={approvedRect.width} height={bottomExtension} fill="#C0392B" opacity="0.4" />
              )}

              {/* Labels */}
              <text x="50" y="50" textAnchor="middle" className="text-[3px] fill-gray-700 font-medium">
                Approved: {plotData.approvedArea.toLocaleString()} sq.m
              </text>
              <text x="50" y="54" textAnchor="middle" className="text-[3px] fill-gray-700">
                Detected: {plotData.detectedArea.toLocaleString()} sq.m
              </text>
            </svg>

            {/* Legend */}
            <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm p-3 rounded border border-gray-200">
              <div className="text-xs font-semibold text-gray-900 mb-2">Legend</div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-4 h-3 border-2 border-green-600 border-dashed bg-green-500/20" />
                  <span className="text-gray-700">Approved Boundary</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-4 h-3 border-2 border-[#0B3C5D] bg-transparent" />
                  <span className="text-gray-700">Detected Boundary</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-4 h-3 bg-red-600/60" />
                  <span className="text-gray-700">Deviation Zone</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Compliance Panel */}
        <div className="bg-white rounded border border-gray-200 p-6 mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">Compliance Status</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-start gap-3 p-4 bg-green-50 rounded border border-green-200">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-medium text-gray-900">Lease Payment</div>
                <div className="text-xs text-green-700 mt-1">{plotData.leasePaymentStatus} - Up to date</div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-green-50 rounded border border-green-200">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-medium text-gray-900">Water Charges</div>
                <div className="text-xs text-green-700 mt-1">{plotData.waterChargesStatus} - Current</div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-blue-50 rounded border border-blue-200">
              <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-medium text-gray-900">Industry Status</div>
                <div className="text-xs text-blue-700 mt-1">{plotData.industryStatus} - Active</div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-orange-50 rounded border border-orange-200">
              <Calendar className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-medium text-gray-900">Last Inspection</div>
                <div className="text-xs text-orange-700 mt-1">
                  {new Date(plotData.lastInspectionDate).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white rounded border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Recommended Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="flex items-center justify-center gap-2 px-6 py-3 bg-[#C0392B] text-white rounded font-medium hover:bg-[#C0392B]/90 transition-colors">
              <FileText className="w-4 h-4" />
              Generate Legal Notice
            </button>
            <button className="flex items-center justify-center gap-2 px-6 py-3 bg-[#FF9933] text-white rounded font-medium hover:bg-[#FF9933]/90 transition-colors">
              <Calendar className="w-4 h-4" />
              Schedule Inspection
            </button>
            <button className="flex items-center justify-center gap-2 px-6 py-3 bg-[#0B3C5D] text-white rounded font-medium hover:bg-[#0B3C5D]/90 transition-colors">
              <Download className="w-4 h-4" />
              Download PDF Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}