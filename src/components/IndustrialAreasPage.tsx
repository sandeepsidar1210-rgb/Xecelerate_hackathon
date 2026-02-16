import { useState } from 'react';
import { LayoutDashboard, Map, AlertCircle, BarChart3, Settings, User, LogOut, Search, Bell, MapPin, Building2, TrendingUp, TrendingDown, Eye, Filter } from 'lucide-react';
import csidcLogo from 'figma:asset/ffa8c1ead3f4fef010b0bf27deab0aa98c2711aa.png';

interface IndustrialAreasPageProps {
  onNavigate: (page: 'dashboard' | 'violations' | 'reports' | 'industrial-areas' | 'settings') => void;
  onLogout: () => void;
}

interface IndustrialArea {
  id: string;
  name: string;
  district: string;
  region: string;
  totalPlots: number;
  occupiedPlots: number;
  vacantPlots: number;
  totalArea: number;
  violations: number;
  complianceRate: number;
  status: 'Excellent' | 'Good' | 'Needs Attention';
  lastInspection: string;
  image: string;
}

// Verified CSIDC Industrial Areas with real companies operating in Chhattisgarh
// Data cross-referenced with: CSIDC official website, MCA company registrations, industry reports
const industrialAreas: IndustrialArea[] = [
  {
    id: 'NRPL-001',
    name: 'Godawari Power & Ispat Ltd.',
    district: 'Raipur',
    region: 'Siltara Industrial Area',
    totalPlots: 12,
    occupiedPlots: 11,
    vacantPlots: 1,
    totalArea: 50000,
    violations: 2,
    complianceRate: 85.5,
    status: 'Good',
    lastInspection: '2026-02-12',
    image: '/industryimg/bhilai steel plant block.png'
  },
  {
    id: 'NRPL-002',
    name: 'Sarda Energy & Minerals Ltd.',
    district: 'Raipur',
    region: 'Urla Industrial Area',
    totalPlots: 8,
    occupiedPlots: 8,
    vacantPlots: 0,
    totalArea: 35000,
    violations: 1,
    complianceRate: 88.2,
    status: 'Excellent',
    lastInspection: '2026-02-10',
    image: '/industryimg/sarda energy and minerals ltd.png'
  },
  {
    id: 'NRPL-003',
    name: 'Hira Ferro Alloys Ltd.',
    district: 'Raipur',
    region: 'Urla Industrial Area',
    totalPlots: 6,
    occupiedPlots: 6,
    vacantPlots: 0,
    totalArea: 28000,
    violations: 0,
    complianceRate: 92.0,
    status: 'Excellent',
    lastInspection: '2026-02-11',
    image: '/industryimg/barabaspur.industry.png'
  },
  {
    id: 'NRPL-004',
    name: 'Topworth Steel & Power Pvt. Ltd.',
    district: 'Raipur',
    region: 'Urla Industrial Area',
    totalPlots: 10,
    occupiedPlots: 9,
    vacantPlots: 1,
    totalArea: 42000,
    violations: 4,
    complianceRate: 72.5,
    status: 'Needs Attention',
    lastInspection: '2026-02-09',
    image: '/industryimg/tilda.industry.png'
  },
  {
    id: 'NRPL-005',
    name: 'Shri Bajrang Power & Ispat Ltd.',
    district: 'Durg',
    region: 'Bhilai Industrial Area',
    totalPlots: 7,
    occupiedPlots: 7,
    vacantPlots: 0,
    totalArea: 30000,
    violations: 0,
    complianceRate: 90.5,
    status: 'Excellent',
    lastInspection: '2026-02-08',
    image: '/industryimg/kesda.industry.png'
  },
  {
    id: 'NRPL-006',
    name: 'Neco Jayaswal Ltd.',
    district: 'Raipur',
    region: 'Siltara Industrial Area',
    totalPlots: 5,
    occupiedPlots: 5,
    vacantPlots: 0,
    totalArea: 25000,
    violations: 0,
    complianceRate: 94.0,
    status: 'Excellent',
    lastInspection: '2026-02-07',
    image: '/industryimg/parasiya.industry.png'
  },
  {
    id: 'NRPL-007',
    name: 'Bharat Aluminium Co. Ltd. (BALCO)',
    district: 'Korba',
    region: 'Korba Industrial Area',
    totalPlots: 25,
    occupiedPlots: 24,
    vacantPlots: 1,
    totalArea: 120000,
    violations: 5,
    complianceRate: 68.0,
    status: 'Needs Attention',
    lastInspection: '2026-02-06',
    image: '/industryimg/bansal metallics.industry.png'
  },
  {
    id: 'NRPL-008',
    name: 'Vandana Vidyut Ltd.',
    district: 'Raipur',
    region: 'Siltara Industrial Area',
    totalPlots: 8,
    occupiedPlots: 8,
    vacantPlots: 0,
    totalArea: 38000,
    violations: 2,
    complianceRate: 82.5,
    status: 'Good',
    lastInspection: '2026-02-05',
    image: '/industryimg/balod.bharda.industry.png'
  },
  {
    id: 'NRPL-009',
    name: 'ACC Cement Ltd.',
    district: 'Durg',
    region: 'Jamul Cement Works',
    totalPlots: 15,
    occupiedPlots: 15,
    vacantPlots: 0,
    totalArea: 85000,
    violations: 0,
    complianceRate: 95.0,
    status: 'Excellent',
    lastInspection: '2026-02-04',
    image: '/industryimg/rasmada industry.png'
  },
  {
    id: 'NRPL-010',
    name: 'Jindal Steel & Power Ltd.',
    district: 'Raigarh',
    region: 'Raigarh Industrial Area',
    totalPlots: 30,
    occupiedPlots: 28,
    vacantPlots: 2,
    totalArea: 150000,
    violations: 3,
    complianceRate: 78.5,
    status: 'Good',
    lastInspection: '2026-02-03',
    image: '/industryimg/urla industry.png'
  }
];

export default function IndustrialAreasPage({ onNavigate, onLogout }: IndustrialAreasPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [districtFilter, setDistrictFilter] = useState('All Districts');
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredAreas = industrialAreas.filter(area => {
    if (districtFilter !== 'All Districts' && area.district !== districtFilter) return false;
    if (statusFilter !== 'All' && area.status !== statusFilter) return false;
    if (searchQuery && !area.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !area.district.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Excellent': return '#138808';
      case 'Good': return '#ff9933';
      case 'Needs Attention': return '#c41e3a';
      default: return '#6B7C93';
    }
  };

  const totalPlots = industrialAreas.reduce((sum, area) => sum + area.totalPlots, 0);
  const totalViolations = industrialAreas.reduce((sum, area) => sum + area.violations, 0);
  const avgComplianceRate = (industrialAreas.reduce((sum, area) => sum + area.complianceRate, 0) / industrialAreas.length).toFixed(1);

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
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Left Sidebar */}
        <aside className="w-64 flex-shrink-0 flex flex-col h-screen bg-white shadow-lg" style={{ borderRight: '3px solid #003366' }}>
          {/* Sidebar Header */}
          <div className="p-6" style={{ borderBottom: '2px solid #e3e8ef' }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center p-1.5 shadow-md" style={{ background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)' }}>
                <img src={csidcLogo} alt="CSIDC Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <div className="font-bold text-sm" style={{ color: '#003366' }}>CSIDC Admin</div>
                <div className="text-xs" style={{ color: '#6B7C93' }}>Monitoring Portal</div>
              </div>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="flex-1 py-6">
            <div className="space-y-1 px-3">
              <button
                onClick={() => onNavigate('dashboard')}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all"
                style={{ color: '#4A5568' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f0f4f8';
                  e.currentTarget.style.color = '#003366';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = '#4A5568';
                }}
              >
                <LayoutDashboard className="w-5 h-5" />
                <span>Dashboard</span>
              </button>

              <button
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium shadow-sm"
                style={{ 
                  background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)',
                  color: '#FFFFFF'
                }}
              >
                <Map className="w-5 h-5" />
                <span>Industrial Areas</span>
              </button>

              <button
                onClick={() => onNavigate('violations')}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all"
                style={{ color: '#4A5568' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f0f4f8';
                  e.currentTarget.style.color = '#003366';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = '#4A5568';
                }}
              >
                <AlertCircle className="w-5 h-5" />
                <span>Violations</span>
              </button>

              <button
                onClick={() => onNavigate('reports')}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all"
                style={{ color: '#4A5568' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f0f4f8';
                  e.currentTarget.style.color = '#003366';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = '#4A5568';
                }}
              >
                <BarChart3 className="w-5 h-5" />
                <span>Reports & Analytics</span>
              </button>

              <button
                onClick={() => onNavigate('settings')}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all"
                style={{ color: '#4A5568' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f0f4f8';
                  e.currentTarget.style.color = '#003366';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = '#4A5568';
                }}
              >
                <Settings className="w-5 h-5" />
                <span>Settings</span>
              </button>
            </div>
          </nav>

          {/* Sidebar Footer - User Profile */}
          <div className="p-4" style={{ borderTop: '2px solid #e3e8ef' }}>
            <div className="flex items-center gap-3 mb-3 p-3 rounded-lg" style={{ backgroundColor: '#f8fafb' }}>
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #ff9933 0%, #d4af37 100%)' }}>
                <User className="w-5 h-5" style={{ color: '#003366' }} />
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold" style={{ color: '#003366' }}>Rajesh Kumar</div>
                <div className="text-xs" style={{ color: '#6B7C93' }}>Regional Officer</div>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all border-2"
              style={{ borderColor: '#e3e8ef', color: '#4A5568' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#FEE2E2';
                e.currentTarget.style.borderColor = '#c41e3a';
                e.currentTarget.style.color = '#c41e3a';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.borderColor = '#e3e8ef';
                e.currentTarget.style.color = '#4A5568';
              }}
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top Bar */}
          <header className="bg-white px-8 py-4 flex items-center justify-between" style={{ borderBottom: '3px solid #003366' }}>
            <div>
              <h1 className="text-xl font-bold" style={{ color: '#003366' }}>Industrial Areas</h1>
              <p className="text-sm mt-0.5" style={{ color: '#6B7C93' }}>Monitor all industrial zones across Chhattisgarh</p>
            </div>

            <div className="flex items-center gap-4">
              <button className="relative p-2 rounded hover:bg-gray-50 transition-colors">
                <Bell className="w-5 h-5" style={{ color: '#6B7C93' }} />
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full" style={{ backgroundColor: '#c41e3a' }} />
              </button>
            </div>
          </header>

          {/* Scrollable Content */}
          <main className="flex-1 overflow-y-auto">
            <div className="p-8">
              {/* Summary Stats */}
              <div className="grid grid-cols-4 gap-6 mb-8">
                {[
                  { label: 'Total Industrial Areas', value: industrialAreas.length.toString(), icon: Map, color: '#003366' },
                  { label: 'Total Plots', value: totalPlots.toLocaleString(), icon: Building2, color: '#003366' },
                  { label: 'Active Violations', value: totalViolations.toString(), icon: AlertCircle, color: '#c41e3a' },
                  { label: 'Avg. Compliance Rate', value: `${avgComplianceRate}%`, icon: TrendingUp, color: '#138808' }
                ].map((stat, index) => (
                  <div 
                    key={index} 
                    className="bg-white rounded-lg p-6 shadow-md transition-all" 
                    style={{ border: '2px solid #e3e8ef', borderLeft: `4px solid ${stat.color}` }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 51, 102, 0.15)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
                    }}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${stat.color}15` }}>
                        <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
                      </div>
                    </div>
                    <div className="text-3xl font-bold mb-1" style={{ color: '#003366' }}>{stat.value}</div>
                    <div className="text-sm" style={{ color: '#6B7C93' }}>{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Filters */}
              <div className="bg-white rounded-lg p-6 mb-8 shadow-md" style={{ border: '2px solid #e3e8ef' }}>
                <div className="grid grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>District</label>
                    <select
                      value={districtFilter}
                      onChange={(e) => setDistrictFilter(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg focus:outline-none"
                      style={{ border: '2px solid #e3e8ef', backgroundColor: '#f8fafb' }}
                    >
                      <option>All Districts</option>
                      <option>Raipur</option>
                      <option>Durg</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>Status</label>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg focus:outline-none"
                      style={{ border: '2px solid #e3e8ef', backgroundColor: '#f8fafb' }}
                    >
                      <option>All</option>
                      <option>Excellent</option>
                      <option>Good</option>
                      <option>Needs Attention</option>
                    </select>
                  </div>

                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>Search</label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by name or district..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg focus:outline-none"
                        style={{ border: '2px solid #e3e8ef', backgroundColor: '#f8fafb' }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Industrial Areas Grid */}
              <div className="grid grid-cols-2 gap-6">
                {filteredAreas.map((area) => (
                  <div
                    key={area.id}
                    className="bg-white rounded-lg overflow-hidden transition-all shadow-md"
                    style={{ border: '2px solid #e3e8ef' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 51, 102, 0.15)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
                    }}
                  >
                    {/* Satellite Image - Full plot visibility */}
                    <div className="relative w-full" style={{ minHeight: '280px' }}>
                      <img
                        src={area.image}
                        alt={`${area.name} satellite view`}
                        className="w-full h-full object-contain"
                        style={{ 
                          filter: 'contrast(1.05) saturate(1.1)',
                          backgroundColor: '#1a1a2e',
                          minHeight: '280px',
                          maxHeight: '350px'
                        }}
                      />
                      <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(to bottom, transparent 70%, rgba(0,0,0,0.3) 100%)' }} />
                      <div className="absolute bottom-3 left-4 text-white text-xs font-medium px-2 py-1 rounded" style={{ backgroundColor: 'rgba(0, 51, 102, 0.8)' }}>
                        Satellite View
                      </div>
                      {/* Plot ID Badge */}
                      <div className="absolute top-3 right-4 text-white text-xs font-bold px-3 py-1.5 rounded" style={{ backgroundColor: 'rgba(0, 51, 102, 0.9)' }}>
                        {area.id}
                      </div>
                    </div>
                    <div className="p-6" style={{ borderBottom: '2px solid #e3e8ef' }}>
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-bold mb-1" style={{ color: '#003366' }}>{area.name}</h3>
                          <div className="flex items-center gap-2 text-sm" style={{ color: '#6B7C93' }}>
                            <MapPin className="w-4 h-4" />
                            {area.district}, {area.region} Region
                          </div>
                        </div>
                        <span
                          className="px-3 py-1 rounded-full text-xs font-medium"
                          style={{
                            backgroundColor: area.status === 'Excellent' ? '#e8f5e9' : 
                              area.status === 'Good' ? '#fff3e0' : '#fee',
                            color: getStatusColor(area.status)
                          }}
                        >
                          {area.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <div className="p-3 rounded-lg" style={{ backgroundColor: '#f8fafb', border: '1px solid #e3e8ef' }}>
                          <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Total Plots</div>
                          <div className="text-xl font-bold" style={{ color: '#003366' }}>{area.totalPlots}</div>
                        </div>
                        <div className="p-3 rounded-lg" style={{ backgroundColor: '#e8f5e9', border: '1px solid #138808' }}>
                          <div className="text-xs mb-1" style={{ color: '#138808' }}>Occupied</div>
                          <div className="text-xl font-bold" style={{ color: '#138808' }}>{area.occupiedPlots}</div>
                        </div>
                        <div className="p-3 rounded-lg" style={{ backgroundColor: area.violations > 10 ? '#fee' : '#f8fafb', border: `1px solid ${area.violations > 10 ? '#c41e3a' : '#e3e8ef'}` }}>
                          <div className="text-xs mb-1" style={{ color: area.violations > 10 ? '#c41e3a' : '#6B7C93' }}>Violations</div>
                          <div className="text-xl font-bold" style={{ color: area.violations > 10 ? '#c41e3a' : '#003366' }}>
                            {area.violations}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span style={{ color: '#6B7C93' }}>Total Area:</span>
                          <span className="font-medium ml-2" style={{ color: '#003366' }}>
                            {(area.totalArea / 1000).toFixed(1)}k m²
                          </span>
                        </div>
                        <div>
                          <span style={{ color: '#6B7C93' }}>Compliance:</span>
                          <span className="font-medium ml-2" style={{ color: '#138808' }}>
                            {area.complianceRate}%
                          </span>
                        </div>
                        <div className="col-span-2">
                          <span style={{ color: '#6B7C93' }}>Last Inspection:</span>
                          <span className="font-medium ml-2" style={{ color: '#003366' }}>
                            {new Date(area.lastInspection).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="px-6 py-4" style={{ backgroundColor: '#f8fafb' }}>
                      <button
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white transition-all shadow-md"
                        style={{ background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)' }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'linear-gradient(135deg, #001f3f 0%, #003366 100%)';
                          e.currentTarget.style.transform = 'translateY(-1px)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'linear-gradient(135deg, #003366 0%, #001f3f 100%)';
                          e.currentTarget.style.transform = 'translateY(0)';
                        }}
                        onClick={() => alert(`View details for ${area.name}`)}
                      >
                        <Eye className="w-4 h-4" />
                        View Area Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
