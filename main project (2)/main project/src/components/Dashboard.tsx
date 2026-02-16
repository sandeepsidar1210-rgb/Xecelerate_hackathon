import { useState } from 'react';
import { MapPin, AlertTriangle, Building2, Layers, LogOut, FileText, Settings, User, Search, Bell, LayoutDashboard, Map, AlertCircle, BarChart3, X, ChevronRight, Brain, Activity, Shield, FileCheck, AlertOctagon, Send, TrendingDown } from 'lucide-react';
import Sentinel2MonitoringMap, { type ComplianceSummary } from './Sentinel2MonitoringMap';
import csidcLogo from 'figma:asset/ffa8c1ead3f4fef010b0bf27deab0aa98c2711aa.png';

interface DashboardProps {
  onNavigate: (page: 'dashboard' | 'violations' | 'reports' | 'industrial-areas' | 'settings') => void;
  onLogout: () => void;
}

export default function Dashboard({ onNavigate, onLogout }: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [dismissedAlert, setDismissedAlert] = useState(false);
  const [complianceSummary, setComplianceSummary] = useState<ComplianceSummary | null>(null);

  const notifications = [
    {
      id: 1,
      title: 'New Violation Detected',
      message: 'Plot NRPL-007 (ChemTech Industries) flagged for horizontal + vertical expansion',
      time: '2 hours ago',
      type: 'alert',
      unread: true
    },
    {
      id: 2,
      title: 'Inspection Scheduled',
      message: 'Field inspection scheduled for Mahadev Textile Mills (NRPL-004)',
      time: '5 hours ago',
      type: 'info',
      unread: true
    },
    {
      id: 3,
      title: 'Compliance Notice Sent',
      message: 'Legal notice issued to Bhilai Steel Manufacturing (NRPL-001)',
      time: '1 day ago',
      type: 'success',
      unread: false
    },
    {
      id: 4,
      title: 'Report Generated',
      message: 'Monthly compliance report ready for download',
      time: '2 days ago',
      type: 'info',
      unread: false
    }
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // In a real app, this would trigger search functionality
      alert(`Searching for: ${searchQuery}`);
    }
  };

  const handleKPIClick = (kpiLabel: string) => {
    if (kpiLabel === 'Active Violations' || kpiLabel === 'Unauthorized Construction') {
      onNavigate('violations');
    } else if (kpiLabel === 'Compliance Rate') {
      onNavigate('reports');
    }
  };

  const handleViolationClick = (plotId: string) => {
    // In a real app, this would navigate to the plot detail page
    alert(`Viewing details for ${plotId}`);
  };

  const fallbackSummary: ComplianceSummary = {
    plotId: 'NRPL-007',
    complianceStatus: 'Critical Violation',
    riskScore: 78,
    confidenceLabel: 'High',
    confidencePercent: 92,
    ndviPrevious: 0.32,
    ndviCurrent: 0.18,
    ndbiPrevious: 0.15,
    ndbiCurrent: 0.58,
    approvedHeight: 14,
    detectedHeight: 20.5,
    zoningLimit: 16,
    approvedArea: 22000,
    detectedArea: 27500,
    severity: 'high',
    violationType: 'Horizontal + Vertical Expansion',
  };

  const summary = complianceSummary ?? fallbackSummary;
  const ndviDrop = summary.ndviPrevious - summary.ndviCurrent;
  const ndbiRise = summary.ndbiCurrent - summary.ndbiPrevious;
  const heightDelta = summary.detectedHeight - summary.approvedHeight;
  const heightDeltaPct = summary.approvedHeight > 0 ? (heightDelta / summary.approvedHeight) * 100 : 0;
  const deviation = Math.max(0, summary.detectedArea - summary.approvedArea);
  const deviationPct = summary.approvedArea > 0 ? (deviation / summary.approvedArea) * 100 : 0;
  const landUseDetected = ndviDrop > 0.15 || ndbiRise > 0.15;
  const heightViolation = heightDelta > 0.5;
  const historicalFlagged = summary.riskScore >= 60;

  const riskLabel = summary.riskScore >= 80
    ? 'High Risk Level'
    : summary.riskScore >= 60
    ? 'Elevated Risk'
    : summary.riskScore >= 30
    ? 'Moderate Risk'
    : 'Low Risk';

  return (
    <div className="min-h-screen" style={{ background: '#f5f7fa' }}>
      {/* Government Top Bar - Tricolor */}
      <div className="govt-tricolor" />
      
      {/* Government Header */}
      <div className="govt-header text-white">
        <div className="px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 bg-white rounded-full p-2 shadow-lg">
                  <img src={csidcLogo} alt="CSIDC" className="w-full h-full object-contain" />
                </div>
                <div>
                  <div className="font-bold text-lg" style={{ letterSpacing: '0.5px' }}>
                    छत्तीसगढ़ राज्य औद्योगिक विकास निगम
                  </div>
                  <div className="text-sm opacity-90">
                    Chhattisgarh State Industrial Development Corporation
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <div className="text-xs opacity-75">Officer Login</div>
                <div className="font-semibold">Rajesh Kumar, IAS</div>
                <div className="text-xs" style={{ color: '#ff9933' }}>Regional Officer - Raipur Zone</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sub Header - Navigation */}
      <div className="bg-white shadow-sm" style={{ borderBottom: '2px solid #e3e8ef' }}>
        <div className="px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <button
                onClick={() => onNavigate('dashboard')}
                className="px-5 py-4 font-semibold text-sm border-b-3 transition-all"
                style={{ 
                  borderBottom: '3px solid #003366',
                  color: '#003366',
                  background: '#f0f4f8'
                }}
              >
                <div className="flex items-center gap-2">
                  <LayoutDashboard className="w-4 h-4" />
                  DASHBOARD
                </div>
              </button>

              <button
                onClick={() => onNavigate('industrial-areas')}
                className="px-5 py-4 font-semibold text-sm transition-all hover:bg-gray-50"
                style={{ color: '#4a5568' }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#003366'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#4a5568'}
              >
                <div className="flex items-center gap-2">
                  <Map className="w-4 h-4" />
                  INDUSTRIAL AREAS
                </div>
              </button>

              <button
                onClick={() => onNavigate('violations')}
                className="px-5 py-4 font-semibold text-sm transition-all hover:bg-gray-50 relative"
                style={{ color: '#4a5568' }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#003366'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#4a5568'}
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  VIOLATIONS
                  <span 
                    className="text-white text-xs px-2 py-0.5 rounded-sm font-bold ml-1" 
                    style={{ background: '#c41e3a' }}
                  >
                    19
                  </span>
                </div>
              </button>

              <button
                onClick={() => onNavigate('reports')}
                className="px-5 py-4 font-semibold text-sm transition-all hover:bg-gray-50"
                style={{ color: '#4a5568' }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#003366'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#4a5568'}
              >
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" />
                  REPORTS
                </div>
              </button>

              <button
                onClick={() => onNavigate('settings')}
                className="px-5 py-4 font-semibold text-sm transition-all hover:bg-gray-50"
                style={{ color: '#4a5568' }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#003366'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#4a5568'}
              >
                <div className="flex items-center gap-2">
                  <Settings className="w-4 h-4" />
                  SETTINGS
                </div>
              </button>
            </div>

            <div className="flex items-center gap-3 py-3">
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#64748b' }} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search plots, violations..."
                  className="pl-10 pr-4 py-2 rounded border-2 w-64 focus:outline-none text-sm"
                  style={{ 
                    borderColor: '#d1d9e6',
                    backgroundColor: '#ffffff'
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = '#003366'}
                  onBlur={(e) => e.currentTarget.style.borderColor = '#d1d9e6'}
                />
              </form>

              <div className="relative">
                <button 
                  className="p-2.5 rounded-full transition-all relative"
                  style={{ background: '#f0f4f8' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#e3e8ef'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#f0f4f8'}
                >
                  <Bell className="w-5 h-5" style={{ color: '#003366' }} />
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                    3
                  </span>
                </button>
              </div>

              <div className="relative">
                <button
                  onClick={() => setShowProfile(!showProfile)}
                  className="flex items-center gap-2 p-2 rounded transition-all"
                  style={{ background: '#f0f4f8' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#e3e8ef'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#f0f4f8'}
                >
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-semibold" style={{ background: '#003366' }}>
                    RK
                  </div>
                </button>

                {showProfile && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded shadow-lg border-2 z-50" style={{ borderColor: '#d1d9e6' }}>
                    <div className="p-4" style={{ background: '#f8fafb', borderBottom: '2px solid #e3e8ef' }}>
                      <div className="font-bold" style={{ color: '#003366' }}>Rajesh Kumar, IAS</div>
                      <div className="text-sm text-gray-600">Regional Officer</div>
                      <div className="text-xs text-gray-500 mt-1">rajesh.kumar@csidc.gov.in</div>
                    </div>
                    <div className="p-2">
                      <button 
                        className="w-full text-left px-4 py-2 rounded hover:bg-gray-50 text-sm transition-colors"
                        onClick={() => {
                          alert('View Profile');
                          setShowProfile(false);
                        }}
                      >
                        View Profile
                      </button>
                      <button 
                        className="w-full text-left px-4 py-2 rounded hover:bg-gray-50 text-sm transition-colors"
                        onClick={() => {
                          onNavigate('settings');
                          setShowProfile(false);
                        }}
                      >
                        Settings
                      </button>
                      <button 
                        className="w-full text-left px-4 py-2 rounded hover:bg-gray-50 text-sm transition-colors"
                        onClick={() => {
                          alert('Help & Support');
                          setShowProfile(false);
                        }}
                      >
                        Help & Support
                      </button>
                    </div>
                    <div className="p-2" style={{ borderTop: '2px solid #e3e8ef' }}>
                      <button
                        onClick={onLogout}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded text-sm font-semibold transition-all"
                        style={{ background: '#c41e3a', color: 'white' }}
                        onMouseEnter={(e) => e.currentTarget.style.background = '#a01729'}
                        onMouseLeave={(e) => e.currentTarget.style.background = '#c41e3a'}
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="px-6 py-8">
        {/* Page Title */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1" style={{ color: '#003366' }}>
            Dashboard Overview
          </h1>
          <p className="text-sm flex items-center gap-2" style={{ color: '#64748b' }}>
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            Real-time satellite monitoring and compliance tracking system
          </p>
        </div>

        {/* KPI Cards - Grid of 5 */}
        <div className="grid grid-cols-5 gap-6 mb-8">
          {[
            {
              icon: MapPin,
              label: 'Total Plots',
              value: '47',
              change: 'Across 10 industrial areas',
              changeType: 'positive',
              color: '#0F4C5C',
              accentColor: '#C6A75E',
              bgGradient: 'linear-gradient(135deg, #0F4C5C08 0%, #C6A75E08 100%)'
            },
            {
              icon: AlertTriangle,
              label: 'Active Violations',
              value: '22',
              change: '+2 this month',
              changeType: 'negative',
              color: '#C62828',
              accentColor: '#C62828',
              bgGradient: 'linear-gradient(135deg, #C6282808 0%, #FF525208 100%)'
            },
            {
              icon: Building2,
              label: 'Unauthorized Construction',
              value: '5',
              change: '-1 resolved',
              changeType: 'positive',
              color: '#F57C00',
              accentColor: '#F9A825',
              bgGradient: 'linear-gradient(135deg, #F57C0008 0%, #F9A82508 100%)'
            },
            {
              icon: Layers,
              label: 'Vacant Plots',
              value: '8',
              change: '2 allotment pending',
              changeType: 'neutral',
              color: '#6B7C93',
              accentColor: '#1F3A5F',
              bgGradient: 'linear-gradient(135deg, #6B7C9308 0%, #1F3A5F08 100%)'
            },
            {
              icon: FileText,
              label: 'Compliance Rate',
              value: '79.6%',
              change: '+1.8% from last month',
              changeType: 'positive',
              color: '#2E7D32',
              accentColor: '#2E7D32',
              bgGradient: 'linear-gradient(135deg, #2E7D3208 0%, #4CAF5008 100%)'
            }
          ].map((kpi, index) => (
            <div
              key={index}
              onClick={() => handleKPIClick(kpi.label)}
              className="bg-white rounded-xl p-6 transition-all cursor-pointer transform hover:-translate-y-2 relative overflow-hidden group"
              style={{ 
                border: '1px solid #E8EDF2', 
                boxShadow: '0 2px 8px rgba(15, 76, 92, 0.04)',
                background: kpi.bgGradient
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = `0 8px 24px ${kpi.accentColor}30`;
                e.currentTarget.style.borderColor = kpi.accentColor + '40';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(15, 76, 92, 0.04)';
                e.currentTarget.style.borderColor = '#E8EDF2';
              }}
            >
              {/* Accent bar */}
              <div className="absolute top-0 left-0 right-0 h-1" style={{ background: `linear-gradient(90deg, ${kpi.accentColor} 0%, ${kpi.accentColor}80 100%)` }} />
              
              <div className="flex items-start justify-between mb-4">
                <div 
                  className="w-14 h-14 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform" 
                  style={{ 
                    background: `linear-gradient(135deg, ${kpi.color} 0%, ${kpi.accentColor} 100%)`,
                    boxShadow: `0 4px 12px ${kpi.color}30`
                  }}
                >
                  <kpi.icon className="w-7 h-7" style={{ color: '#FFFFFF' }} />
                </div>
                <ChevronRight className="w-5 h-5 opacity-30 group-hover:opacity-100 transition-opacity" style={{ color: kpi.accentColor }} />
              </div>
              <div className="text-3xl font-bold mb-2" style={{ color: '#1F3A5F', letterSpacing: '-0.02em' }}>{kpi.value}</div>
              <div className="text-sm font-medium mb-3" style={{ color: '#4A5568' }}>{kpi.label}</div>
              <div className="flex items-center gap-1.5">
                <div
                  className="text-xs font-semibold px-2.5 py-1 rounded-full"
                  style={{
                    backgroundColor: kpi.changeType === 'positive' ? '#E8F5E9' : kpi.changeType === 'negative' ? '#FFEBEE' : '#F4F6F8',
                    color: kpi.changeType === 'positive' ? '#2E7D32' : kpi.changeType === 'negative' ? '#C62828' : '#6B7C93'
                  }}
                >
                  {kpi.change}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Alert Banner */}
        {!dismissedAlert && (
          <div 
            className="rounded-xl p-6 mb-8 shadow-lg relative overflow-hidden" 
            style={{ 
              background: 'linear-gradient(135deg, #FFF3E0 0%, #FFE0B2 100%)', 
              border: '1px solid #F9A825'
            }}
          >
            <div className="absolute top-0 left-0 w-1 h-full" style={{ background: 'linear-gradient(180deg, #F57C00 0%, #F9A825 100%)' }} />
            <div className="flex items-start gap-4 ml-2">
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0" 
                style={{ background: 'linear-gradient(135deg, #F57C00 0%, #F9A825 100%)', boxShadow: '0 4px 12px rgba(245, 124, 0, 0.3)' }}
              >
                <AlertTriangle className="w-6 h-6" style={{ color: '#FFFFFF' }} />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg mb-2" style={{ color: '#E65100' }}>⚠️ Action Required</h3>
                <p className="text-sm leading-relaxed" style={{ color: '#E65100' }}>
                  3 new high-priority violations detected in Korba Industrial Area (BALCO - Vedanta) requiring immediate inspection. 
                  Legal notices pending for 5 unauthorized constructions in monitored zones.
                </p>
              </div>
              <button
                onClick={() => onNavigate('violations')}
                className="px-6 py-2.5 rounded-lg font-semibold text-sm text-white transition-all flex-shrink-0 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                style={{ background: 'linear-gradient(135deg, #F57C00 0%, #F9A825 100%)' }}
              >
                View Details
              </button>
              <button
                onClick={() => setDismissedAlert(true)}
                className="p-2 rounded-lg hover:bg-orange-200 transition-colors flex-shrink-0"
              >
                <X className="w-5 h-5" style={{ color: '#F57C00' }} />
              </button>
            </div>
          </div>
        )}

        {/* Large Monitoring Map */}
        <div className="mb-8">
          <Sentinel2MonitoringMap onComplianceUpdate={setComplianceSummary} />
        </div>

        {/* AI Compliance Intelligence Section */}
        <div className="mb-8">
          {/* Section Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-3" style={{ color: '#003366' }}>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)' }}>
                  <Brain className="w-6 h-6 text-white" />
                </div>
                AI Compliance Intelligence
              </h2>
              <p className="text-sm mt-1 ml-13" style={{ color: '#6B7C93' }}>
                Automated compliance monitoring using satellite imagery, IoT sensors, and historical data
              </p>
            </div>
          </div>

          {/* AI Summary Card */}
          <div className="bg-white rounded-xl p-6 mb-6 shadow-lg" style={{ border: '2px solid #e3e8ef' }}>
            <div className="grid grid-cols-4 gap-6">
              {/* Compliance Status */}
              <div className="p-4 rounded-lg" style={{ background: 'linear-gradient(135deg, #c41e3a08 0%, #c41e3a15 100%)', border: '2px solid #c41e3a30' }}>
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-5 h-5" style={{ color: '#c41e3a' }} />
                  <div className="text-xs font-semibold" style={{ color: '#6B7C93' }}>COMPLIANCE STATUS</div>
                </div>
                <div className="text-2xl font-bold mb-1" style={{ color: '#c41e3a' }}>{summary.complianceStatus}</div>
                <div className="text-xs" style={{ color: '#6B7C93' }}>Plot {summary.plotId}</div>
              </div>

              {/* Overall Risk Score */}
              <div className="p-4 rounded-lg" style={{ background: 'linear-gradient(135deg, #ff993308 0%, #ff993315 100%)', border: '2px solid #ff993330' }}>
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="w-5 h-5" style={{ color: '#ff9933' }} />
                  <div className="text-xs font-semibold" style={{ color: '#6B7C93' }}>OVERALL RISK SCORE</div>
                </div>
                <div className="text-2xl font-bold mb-1" style={{ color: '#ff9933' }}>{summary.riskScore}/100</div>
                <div className="text-xs" style={{ color: '#6B7C93' }}>{riskLabel}</div>
              </div>

              {/* Confidence Level */}
              <div className="p-4 rounded-lg" style={{ background: 'linear-gradient(135deg, #00336608 0%, #00336615 100%)', border: '2px solid #00336630' }}>
                <div className="flex items-center gap-2 mb-2">
                  <AlertOctagon className="w-5 h-5" style={{ color: '#003366' }} />
                  <div className="text-xs font-semibold" style={{ color: '#6B7C93' }}>CONFIDENCE LEVEL</div>
                </div>
                <div className="text-2xl font-bold mb-1" style={{ color: '#003366' }}>{summary.confidenceLabel}</div>
                <div className="text-xs" style={{ color: '#6B7C93' }}>{summary.confidencePercent}% Accuracy</div>
              </div>

              {/* Data Sources */}
              <div className="p-4 rounded-lg" style={{ background: 'linear-gradient(135deg, #f8fafb 0%, #f0f4f8 100%)', border: '2px solid #e3e8ef' }}>
                <div className="flex items-center gap-2 mb-2">
                  <Layers className="w-5 h-5" style={{ color: '#6B7C93' }} />
                  <div className="text-xs font-semibold" style={{ color: '#6B7C93' }}>DATA SOURCES</div>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {['Sentinel-2', 'NDVI/NDBI', 'IoT LiDAR', 'Historical'].map((source, idx) => (
                    <span key={idx} className="text-xs px-2 py-0.5 rounded-full" style={{ background: '#003366', color: 'white' }}>
                      {source}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* AI Insights Panel */}
          <div className="grid grid-cols-3 gap-6 mb-6">
            {/* Land Use Change */}
            <div className="bg-white rounded-lg p-6 shadow-md" style={{ border: '2px solid #e3e8ef', borderTop: '4px solid #c41e3a' }}>
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ background: '#c41e3a15' }}>
                  <TrendingDown className="w-6 h-6" style={{ color: '#c41e3a' }} />
                </div>
                <span className="text-xs px-3 py-1 rounded-full font-semibold" style={{ background: '#fee', color: '#c41e3a' }}>
                  {landUseDetected ? 'DETECTED' : 'NORMAL'}
                </span>
              </div>
              <h4 className="font-bold mb-2" style={{ color: '#003366' }}>Land Use Change</h4>
              <p className="text-sm mb-3" style={{ color: '#4A5568' }}>
                {landUseDetected ? 'Vegetation → Built-up transition detected' : 'No significant land-use change detected'}
              </p>
              <div className="space-y-1 text-xs" style={{ color: '#6B7C93' }}>
                <div>• NDVI: {summary.ndviPrevious.toFixed(2)} → {summary.ndviCurrent.toFixed(2)}</div>
                <div>• NDBI: {summary.ndbiPrevious.toFixed(2)} → {summary.ndbiCurrent.toFixed(2)}</div>
                <div>• Change window: 1-2 months</div>
              </div>
            </div>

            {/* Structural Height Check */}
            <div className="bg-white rounded-lg p-6 shadow-md" style={{ border: '2px solid #e3e8ef', borderTop: '4px solid #ff9933' }}>
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ background: '#ff993315' }}>
                  <Building2 className="w-6 h-6" style={{ color: '#ff9933' }} />
                </div>
                <span className="text-xs px-3 py-1 rounded-full font-semibold" style={{ background: '#fff3e0', color: '#ff9933' }}>
                  {heightViolation ? 'VIOLATION' : 'COMPLIANT'}
                </span>
              </div>
              <h4 className="font-bold mb-2" style={{ color: '#003366' }}>Structural Height Check</h4>
              <p className="text-sm mb-3" style={{ color: '#4A5568' }}>
                Approved height vs detected height (LiDAR)
              </p>
              <div className="space-y-1 text-xs" style={{ color: '#6B7C93' }}>
                <div>• Approved: {summary.approvedHeight.toFixed(1)} meters</div>
                <div>• Detected: {summary.detectedHeight.toFixed(1)} meters</div>
                <div>• Vertical change: {heightDelta >= 0 ? '+' : ''}{heightDelta.toFixed(1)}m ({heightDeltaPct.toFixed(0)}%)</div>
              </div>
            </div>

            {/* Historical Pattern Check */}
            <div className="bg-white rounded-lg p-6 shadow-md" style={{ border: '2px solid #e3e8ef', borderTop: '4px solid #003366' }}>
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ background: '#00336615' }}>
                  <FileCheck className="w-6 h-6" style={{ color: '#003366' }} />
                </div>
                <span className="text-xs px-3 py-1 rounded-full font-semibold" style={{ background: '#f0f4f8', color: '#003366' }}>
                  {historicalFlagged ? 'FLAGGED' : 'CLEAR'}
                </span>
              </div>
              <h4 className="font-bold mb-2" style={{ color: '#003366' }}>Historical Pattern Check</h4>
              <p className="text-sm mb-3" style={{ color: '#4A5568' }}>
                {historicalFlagged ? 'Previous violations in the plot or area' : 'No recent violations detected'}
              </p>
              <div className="space-y-1 text-xs" style={{ color: '#6B7C93' }}>
                <div>• Area deviation: {deviationPct.toFixed(1)}% of approved area</div>
                <div>• Height status: {heightViolation ? 'Over limit' : 'Within limit'}</div>
                <div>• Risk index: {summary.riskScore}/100</div>
              </div>
            </div>
          </div>

          {/* AI Decision Logic Explainer */}
          <div className="bg-white rounded-lg p-6 mb-6 shadow-md" style={{ border: '2px solid #e3e8ef', background: 'linear-gradient(135deg, #f8fafb 0%, #ffffff 100%)' }}>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)' }}>
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold mb-2" style={{ color: '#003366' }}>AI Decision Logic</h4>
                <p className="text-sm leading-relaxed" style={{ color: '#4A5568' }}>
                  When vegetation loss, built-up increase, and height deviation are detected together, the system automatically flags the plot for inspection and legal review. The AI analyzes satellite imagery changes, LiDAR sensor data, and historical compliance records to identify unauthorized construction patterns with high accuracy.
                </p>
              </div>
            </div>
          </div>

          {/* AI-Recommended Actions */}
          <div className="bg-white rounded-lg p-6 shadow-md" style={{ border: '2px solid #e3e8ef' }}>
            <h4 className="font-bold mb-4 flex items-center gap-2" style={{ color: '#003366' }}>
              <Send className="w-5 h-5" style={{ color: '#ff9933' }} />
              AI-Recommended Actions
            </h4>
            <div className="grid grid-cols-4 gap-4">
              <button
                className="flex flex-col items-center gap-2 p-4 rounded-lg transition-all"
                style={{ border: '2px solid #e3e8ef', background: '#f8fafb' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, #003366 0%, #001f3f 100%)';
                  e.currentTarget.style.borderColor = '#003366';
                  const icon = e.currentTarget.querySelector('.action-icon') as HTMLElement;
                  const text = e.currentTarget.querySelector('.action-text') as HTMLElement;
                  if (icon) icon.style.color = '#FFFFFF';
                  if (text) text.style.color = '#FFFFFF';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#f8fafb';
                  e.currentTarget.style.borderColor = '#e3e8ef';
                  const icon = e.currentTarget.querySelector('.action-icon') as HTMLElement;
                  const text = e.currentTarget.querySelector('.action-text') as HTMLElement;
                  if (icon) icon.style.color = '#003366';
                  if (text) text.style.color = '#003366';
                }}
                onClick={() => alert('Generate Legal Notice')}
              >
                <FileText className="w-6 h-6 action-icon transition-colors" style={{ color: '#003366' }} />
                <span className="text-sm font-semibold action-text transition-colors" style={{ color: '#003366' }}>Generate Legal Notice</span>
              </button>

              <button
                className="flex flex-col items-center gap-2 p-4 rounded-lg transition-all"
                style={{ border: '2px solid #e3e8ef', background: '#f8fafb' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, #ff9933 0%, #d4af37 100%)';
                  e.currentTarget.style.borderColor = '#ff9933';
                  const icon = e.currentTarget.querySelector('.action-icon') as HTMLElement;
                  const text = e.currentTarget.querySelector('.action-text') as HTMLElement;
                  if (icon) icon.style.color = '#003366';
                  if (text) text.style.color = '#003366';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#f8fafb';
                  e.currentTarget.style.borderColor = '#e3e8ef';
                  const icon = e.currentTarget.querySelector('.action-icon') as HTMLElement;
                  const text = e.currentTarget.querySelector('.action-text') as HTMLElement;
                  if (icon) icon.style.color = '#003366';
                  if (text) text.style.color = '#003366';
                }}
                onClick={() => alert('Schedule Physical Inspection')}
              >
                <MapPin className="w-6 h-6 action-icon transition-colors" style={{ color: '#003366' }} />
                <span className="text-sm font-semibold action-text transition-colors" style={{ color: '#003366' }}>Schedule Inspection</span>
              </button>

              <button
                className="flex flex-col items-center gap-2 p-4 rounded-lg transition-all"
                style={{ border: '2px solid #e3e8ef', background: '#f8fafb' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, #138808 0%, #2E7D32 100%)';
                  e.currentTarget.style.borderColor = '#138808';
                  const icon = e.currentTarget.querySelector('.action-icon') as HTMLElement;
                  const text = e.currentTarget.querySelector('.action-text') as HTMLElement;
                  if (icon) icon.style.color = '#FFFFFF';
                  if (text) text.style.color = '#FFFFFF';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#f8fafb';
                  e.currentTarget.style.borderColor = '#e3e8ef';
                  const icon = e.currentTarget.querySelector('.action-icon') as HTMLElement;
                  const text = e.currentTarget.querySelector('.action-text') as HTMLElement;
                  if (icon) icon.style.color = '#003366';
                  if (text) text.style.color = '#003366';
                }}
                onClick={() => alert('Notify Industry Allottee')}
              >
                <Bell className="w-6 h-6 action-icon transition-colors" style={{ color: '#003366' }} />
                <span className="text-sm font-semibold action-text transition-colors" style={{ color: '#003366' }}>Notify Allottee</span>
              </button>

              <button
                className="flex flex-col items-center gap-2 p-4 rounded-lg transition-all"
                style={{ border: '2px solid #e3e8ef', background: '#f8fafb' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, #c41e3a 0%, #a01729 100%)';
                  e.currentTarget.style.borderColor = '#c41e3a';
                  const icon = e.currentTarget.querySelector('.action-icon') as HTMLElement;
                  const text = e.currentTarget.querySelector('.action-text') as HTMLElement;
                  if (icon) icon.style.color = '#FFFFFF';
                  if (text) text.style.color = '#FFFFFF';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#f8fafb';
                  e.currentTarget.style.borderColor = '#e3e8ef';
                  const icon = e.currentTarget.querySelector('.action-icon') as HTMLElement;
                  const text = e.currentTarget.querySelector('.action-text') as HTMLElement;
                  if (icon) icon.style.color = '#003366';
                  if (text) text.style.color = '#003366';
                }}
                onClick={() => alert('Escalate to Legal Department')}
              >
                <AlertTriangle className="w-6 h-6 action-icon transition-colors" style={{ color: '#003366' }} />
                <span className="text-sm font-semibold action-text transition-colors" style={{ color: '#003366' }}>Escalate to Legal</span>
              </button>
            </div>
          </div>
        </div>

        {/* Recent Violations Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden" style={{ border: '1px solid #E8EDF2' }}>
          <div className="px-6 py-5 flex items-center justify-between" style={{ background: 'linear-gradient(135deg, #F8FAFB 0%, #FFFFFF 100%)', borderBottom: '2px solid #E8EDF2' }}>
            <div>
              <h3 className="font-bold text-lg" style={{ color: '#1F3A5F' }}>Recent Violations</h3>
              <p className="text-xs mt-0.5" style={{ color: '#6B7C93' }}>Latest detected compliance issues</p>
            </div>
            <button 
              onClick={() => onNavigate('violations')}
              className="text-sm font-semibold hover:underline flex items-center gap-2 px-4 py-2 rounded-lg transition-all" 
              style={{ color: '#0F4C5C', backgroundColor: '#0F4C5C10' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0F4C5C20'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0F4C5C10'}
            >
              View All Violations
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ background: 'linear-gradient(to bottom, #F8FAFB 0%, #F4F6F8 100%)', borderBottom: '1px solid #E8EDF2' }}>
                  <th className="text-left px-6 py-4 text-xs font-bold tracking-wide" style={{ color: '#4A5568' }}>PLOT ID</th>
                  <th className="text-left px-6 py-4 text-xs font-bold tracking-wide" style={{ color: '#4A5568' }}>LOCATION</th>
                  <th className="text-left px-6 py-4 text-xs font-bold tracking-wide" style={{ color: '#4A5568' }}>VIOLATION TYPE</th>
                  <th className="text-left px-6 py-4 text-xs font-bold tracking-wide" style={{ color: '#4A5568' }}>SEVERITY</th>
                  <th className="text-left px-6 py-4 text-xs font-bold tracking-wide" style={{ color: '#4A5568' }}>DETECTED</th>
                  <th className="text-left px-6 py-4 text-xs font-bold tracking-wide" style={{ color: '#4A5568' }}>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { id: 'NRPL-007', location: 'Siltara Industrial Area', type: 'Horizontal + Vertical Expansion', severity: 'High', detected: '2 hours ago', status: 'Pending' },
                  { id: 'NRPL-004', location: 'Borai Industrial Area', type: 'Encroachment + Vertical Expansion', severity: 'High', detected: '5 hours ago', status: 'Notice Issued' },
                  { id: 'NRPL-001', location: 'Sector 3, Industrial Area', type: 'Unauthorized Extension', severity: 'Medium', detected: '1 day ago', status: 'Under Review' },
                  { id: 'NRPL-008', location: 'Borai Bypass Industrial Zone', type: 'Minor Deviation', severity: 'Medium', detected: '2 days ago', status: 'Assigned' },
                  { id: 'NRPL-002', location: 'Urla Industrial Complex', type: 'Minor Deviation', severity: 'Low', detected: '3 days ago', status: 'Inspection Scheduled' }
                ].map((violation, index) => (
                  <tr
                    key={index}
                    onClick={() => handleViolationClick(violation.id)}
                    className="transition-all cursor-pointer group"
                    style={{ borderBottom: '1px solid #F0F2F5' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#F8FAFB';
                      e.currentTarget.style.transform = 'scale(1.005)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                  >
                    <td className="px-6 py-4">
                      <span className="font-semibold text-sm hover:underline inline-flex items-center gap-2" style={{ color: '#0F4C5C' }}>
                        {violation.id}
                        <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium" style={{ color: '#2C3E50' }}>{violation.location}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm" style={{ color: '#4A5568' }}>{violation.type}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold shadow-sm"
                        style={{
                          background: violation.severity === 'High' 
                            ? 'linear-gradient(135deg, #FFEBEE 0%, #FFCDD2 100%)' 
                            : violation.severity === 'Medium' 
                            ? 'linear-gradient(135deg, #FFF3E0 0%, #FFE0B2 100%)' 
                            : 'linear-gradient(135deg, #E8F5E9 0%, #C8E6C9 100%)',
                          color: violation.severity === 'High' ? '#C62828' : violation.severity === 'Medium' ? '#F57C00' : '#2E7D32',
                          border: `1px solid ${violation.severity === 'High' ? '#FFCDD2' : violation.severity === 'Medium' ? '#FFE0B2' : '#C8E6C9'}`
                        }}
                      >
                        {violation.severity}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm" style={{ color: '#6B7C93' }}>{violation.detected}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span 
                        className="text-xs font-medium px-2.5 py-1 rounded-full" 
                        style={{ backgroundColor: '#F0F2F5', color: '#4A5568' }}
                      >
                        {violation.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}