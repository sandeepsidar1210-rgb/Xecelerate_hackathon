import { useState } from 'react';
import { LayoutDashboard, Map, FileText, MessageSquare, Bell, File, User, LogOut, Search, Eye, MapPin, CheckCircle, AlertTriangle } from 'lucide-react';
import csidcLogo from 'figma:asset/ffa8c1ead3f4fef010b0bf27deab0aa98c2711aa.png';

interface Plot {
  plotId: string;
  industrialArea: string;
  zone: string;
  approvedArea: number;
  currentStatus: string;
  complianceRate: number;
  allotmentDate: string;
  statusColor: string;
}

interface UserMyPlotsProps {
  onNavigate: (page: 'user-dashboard' | 'user-plots' | 'user-raise-issue' | 'user-complaints' | 'user-notices' | 'user-documents' | 'user-profile') => void;
  onLogout: () => void;
  onViewPlotDetail?: (plotId: string) => void;
}

const plots: Plot[] = [
  {
    plotId: 'NRPL-001',
    industrialArea: 'Sector 3, Industrial Area',
    zone: 'Zone A',
    approvedArea: 5000,
    currentStatus: 'Active - Compliant',
    complianceRate: 94.5,
    allotmentDate: '2020-03-15',
    statusColor: '#138808'
  },
  {
    plotId: 'NRPL-002',
    industrialArea: 'Sector 3, Industrial Area',
    zone: 'Zone A',
    approvedArea: 8000,
    currentStatus: 'Under Review',
    complianceRate: 88.2,
    allotmentDate: '2021-07-22',
    statusColor: '#ff9933'
  },
  {
    plotId: 'CG-BHI-2024-0234',
    industrialArea: 'Bhilai Industrial Complex',
    zone: 'Zone B',
    approvedArea: 6500,
    currentStatus: 'Active - Compliant',
    complianceRate: 96.8,
    allotmentDate: '2019-11-08',
    statusColor: '#138808'
  }
];

export default function UserMyPlots({ onNavigate, onLogout, onViewPlotDetail }: UserMyPlotsProps) {
  const [activePage] = useState('user-plots');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPlots = plots.filter(plot =>
    plot.plotId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    plot.industrialArea.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
                <div className="text-xs opacity-75">Industry Allottee</div>
                <div className="font-semibold">Bhilai Steel Manufacturing Ltd.</div>
                <div className="text-xs" style={{ color: '#ff9933' }}>Plot Owner - Raipur Zone</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Left Sidebar */}
        <aside className="w-64 flex-shrink-0 flex flex-col h-screen bg-white shadow-lg" style={{ borderRight: '3px solid #003366' }}>
          <div className="p-6" style={{ borderBottom: '2px solid #e3e8ef' }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center p-1.5 shadow-md" style={{ background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)' }}>
                <img src={csidcLogo} alt="CSIDC Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <div className="font-bold text-sm" style={{ color: '#003366' }}>Allottee Portal</div>
                <div className="text-xs" style={{ color: '#6B7C93' }}>Industry Dashboard</div>
              </div>
            </div>
          </div>

          <nav className="flex-1 py-6">
            <div className="space-y-1 px-3">
              <button
                onClick={() => onNavigate('user-dashboard')}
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
                <span>My Plots</span>
              </button>

              <button
                onClick={() => onNavigate('user-raise-issue')}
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
                <FileText className="w-5 h-5" />
                <span>Raise Issue</span>
              </button>

              <button
                onClick={() => onNavigate('user-complaints')}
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
                <MessageSquare className="w-5 h-5" />
                <span>My Complaints</span>
              </button>

              <button
                onClick={() => onNavigate('user-notices')}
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
                <Bell className="w-5 h-5" />
                <span>Notices & Updates</span>
              </button>

              <button 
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
                <File className="w-5 h-5" />
                <span>Documents</span>
              </button>

              <button 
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
                <User className="w-5 h-5" />
                <span>Profile</span>
              </button>
            </div>
          </nav>

          <div className="p-4" style={{ borderTop: '2px solid #e3e8ef' }}>
            <div className="flex items-center gap-3 mb-3 p-3 rounded-lg" style={{ backgroundColor: '#f8fafb' }}>
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #ff9933 0%, #d4af37 100%)' }}>
                <User className="w-5 h-5" style={{ color: '#003366' }} />
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold" style={{ color: '#003366' }}>Bhilai Steel Mfg.</div>
                <div className="text-xs" style={{ color: '#6B7C93' }}>Plot Allottee</div>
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
              <h1 className="text-xl font-bold" style={{ color: '#003366' }}>My Plots</h1>
              <p className="text-sm mt-0.5" style={{ color: '#6B7C93' }}>View and manage your allotted industrial plots</p>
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
              {/* Summary Cards */}
              <div className="grid grid-cols-3 gap-6 mb-8">
                <div 
                  className="bg-white rounded-lg p-6 shadow-md transition-all" 
                  style={{ border: '2px solid #e3e8ef', borderLeft: '4px solid #003366' }}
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
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#00336615' }}>
                      <MapPin className="w-6 h-6" style={{ color: '#003366' }} />
                    </div>
                  </div>
                  <div className="text-3xl font-bold mb-1" style={{ color: '#003366' }}>{plots.length}</div>
                  <div className="text-sm" style={{ color: '#6B7C93' }}>Total Allotted Plots</div>
                </div>

                <div 
                  className="bg-white rounded-lg p-6 shadow-md transition-all" 
                  style={{ border: '2px solid #e3e8ef', borderLeft: '4px solid #138808' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 16px rgba(19, 136, 8, 0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
                  }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#13880815' }}>
                      <CheckCircle className="w-6 h-6" style={{ color: '#138808' }} />
                    </div>
                  </div>
                  <div className="text-3xl font-bold mb-1" style={{ color: '#138808' }}>
                    {plots.filter(p => p.statusColor === '#138808').length}
                  </div>
                  <div className="text-sm" style={{ color: '#6B7C93' }}>Compliant Plots</div>
                </div>

                <div 
                  className="bg-white rounded-lg p-6 shadow-md transition-all" 
                  style={{ border: '2px solid #e3e8ef', borderLeft: '4px solid #ff9933' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 16px rgba(255, 153, 51, 0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
                  }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#ff993315' }}>
                      <AlertTriangle className="w-6 h-6" style={{ color: '#ff9933' }} />
                    </div>
                  </div>
                  <div className="text-3xl font-bold mb-1" style={{ color: '#ff9933' }}>
                    {plots.filter(p => p.statusColor === '#ff9933').length}
                  </div>
                  <div className="text-sm" style={{ color: '#6B7C93' }}>Under Review</div>
                </div>
              </div>

              {/* Search Bar */}
              <div className="bg-white rounded-lg p-4 mb-6 shadow-md" style={{ border: '2px solid #e3e8ef' }}>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by Plot ID or Industrial Area..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg focus:outline-none"
                    style={{ border: '2px solid #e3e8ef', backgroundColor: '#f8fafb' }}
                  />
                </div>
              </div>

              {/* Plots Grid - Card Layout */}
              <div className="grid grid-cols-1 gap-6">
                {filteredPlots.map((plot, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-lg overflow-hidden shadow-md transition-all"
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
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-bold" style={{ color: '#003366' }}>{plot.plotId}</h3>
                            <span
                              className="inline-block px-3 py-1 rounded-full text-xs font-medium"
                              style={{
                                backgroundColor: `${plot.statusColor}15`,
                                color: plot.statusColor
                              }}
                            >
                              {plot.currentStatus}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-sm mb-1" style={{ color: '#6B7C93' }}>
                            <MapPin className="w-4 h-4" />
                            <span>{plot.industrialArea} • {plot.zone}</span>
                          </div>
                        </div>

                        <button
                          onClick={() => onViewPlotDetail?.(plot.plotId)}
                          className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white transition-all shadow-md"
                          style={{ background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)' }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'linear-gradient(135deg, #001f3f 0%, #003366 100%)';
                            e.currentTarget.style.transform = 'translateY(-1px)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'linear-gradient(135deg, #003366 0%, #001f3f 100%)';
                            e.currentTarget.style.transform = 'translateY(0)';
                          }}
                        >
                          <Eye className="w-4 h-4" />
                          View Details
                        </button>
                      </div>

                      <div className="grid grid-cols-4 gap-6">
                        <div>
                          <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Approved Area</div>
                          <div className="text-lg font-bold" style={{ color: '#003366' }}>{plot.approvedArea.toLocaleString()} m²</div>
                        </div>

                        <div>
                          <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Allotment Date</div>
                          <div className="text-lg font-bold" style={{ color: '#003366' }}>
                            {new Date(plot.allotmentDate).toLocaleDateString('en-IN')}
                          </div>
                        </div>

                        <div>
                          <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Compliance Rate</div>
                          <div className="flex items-center gap-2">
                            <div className="text-lg font-bold" style={{ color: plot.statusColor }}>
                              {plot.complianceRate}%
                            </div>
                          </div>
                          <div className="mt-2 bg-gray-100 rounded-full h-2 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${plot.complianceRate}%`,
                                backgroundColor: plot.statusColor
                              }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Status Indicator</div>
                          <div className="flex items-center gap-2 mt-2">
                            {plot.statusColor === '#138808' ? (
                              <>
                                <CheckCircle className="w-5 h-5" style={{ color: '#138808' }} />
                                <span className="text-sm font-medium" style={{ color: '#138808' }}>No Issues</span>
                              </>
                            ) : (
                              <>
                                <AlertTriangle className="w-5 h-5" style={{ color: '#ff9933' }} />
                                <span className="text-sm font-medium" style={{ color: '#ff9933' }}>Under Review</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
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