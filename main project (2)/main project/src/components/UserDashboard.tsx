import { useState } from 'react';
import { LayoutDashboard, Map, FileText, MessageSquare, Bell, File, User, LogOut, AlertCircle, CheckCircle, Clock, IndianRupee, Download, Brain, Activity, Shield } from 'lucide-react';
import csidcLogo from 'figma:asset/ffa8c1ead3f4fef010b0bf27deab0aa98c2711aa.png';

interface UserDashboardProps {
  onNavigate: (page: 'user-dashboard' | 'user-plots' | 'user-raise-issue' | 'user-complaints' | 'user-notices' | 'user-documents' | 'user-profile') => void;
  onLogout: () => void;
}

export default function UserDashboard({ onNavigate, onLogout }: UserDashboardProps) {
  const [activePage, setActivePage] = useState('user-dashboard');

  const handleNavClick = (page: 'user-dashboard' | 'user-plots' | 'user-raise-issue' | 'user-complaints' | 'user-notices' | 'user-documents' | 'user-profile') => {
    setActivePage(page);
    onNavigate(page);
  };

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
          {/* Sidebar Header */}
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

          {/* Navigation Menu */}
          <nav className="flex-1 py-6">
            <div className="space-y-1 px-3">
              <button
                onClick={() => handleNavClick('user-dashboard')}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium shadow-sm"
                style={{ 
                  background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)',
                  color: '#FFFFFF'
                }}
              >
                <LayoutDashboard className="w-5 h-5" />
                <span>Dashboard</span>
              </button>

              <button
                onClick={() => handleNavClick('user-plots')}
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
                <Map className="w-5 h-5" />
                <span>My Plots</span>
              </button>

              <button
                onClick={() => handleNavClick('user-raise-issue')}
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
                onClick={() => handleNavClick('user-complaints')}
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
                onClick={() => handleNavClick('user-notices')}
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
                onClick={() => handleNavClick('user-documents')}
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
                onClick={() => handleNavClick('user-profile')}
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

          {/* Sidebar Footer - User Profile */}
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
              <h1 className="text-xl font-bold" style={{ color: '#003366' }}>Dashboard Overview</h1>
              <p className="text-sm mt-0.5" style={{ color: '#6B7C93' }}>Welcome to CSIDC Industry Allottee Portal</p>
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
              {/* KPI Cards - Grid of 4 */}
              <div className="grid grid-cols-4 gap-6 mb-8">
                {[
                  {
                    icon: Map,
                    label: 'Total Allotted Plots',
                    value: '3',
                    subtext: 'Raipur & Bhilai zones',
                    color: '#003366',
                    accentColor: '#003366'
                  },
                  {
                    icon: MessageSquare,
                    label: 'Active Complaints',
                    value: '2',
                    subtext: '1 under review',
                    color: '#ff9933',
                    accentColor: '#ff9933'
                  },
                  {
                    icon: CheckCircle,
                    label: 'Compliance Status',
                    value: '94.5%',
                    subtext: 'Good standing',
                    color: '#138808',
                    accentColor: '#138808'
                  },
                  {
                    icon: IndianRupee,
                    label: 'Pending Payments',
                    value: '₹0',
                    subtext: 'All cleared',
                    color: '#6B7C93',
                    accentColor: '#003366'
                  }
                ].map((kpi, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-lg p-6 shadow-md transition-all"
                    style={{ border: '2px solid #e3e8ef', borderLeft: `4px solid ${kpi.accentColor}` }}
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
                      <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${kpi.color}15` }}>
                        <kpi.icon className="w-6 h-6" style={{ color: kpi.color }} />
                      </div>
                    </div>
                    <div className="text-3xl font-bold mb-1" style={{ color: '#003366' }}>{kpi.value}</div>
                    <div className="text-sm mb-1" style={{ color: '#6B7C93' }}>{kpi.label}</div>
                    <div className="text-xs" style={{ color: '#6B7C93' }}>{kpi.subtext}</div>
                  </div>
                ))}
              </div>

              {/* AI Compliance Status (User View - Read-only) */}
              <div className="mb-8">
                <div className="bg-white rounded-xl p-6 shadow-lg" style={{ border: '2px solid #e3e8ef' }}>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)' }}>
                      <Brain className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg" style={{ color: '#003366' }}>AI Compliance Status</h3>
                      <p className="text-sm" style={{ color: '#6B7C93' }}>Automated monitoring results for your plots</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-6">
                    {/* Current Compliance Status */}
                    <div className="p-4 rounded-lg" style={{ background: 'linear-gradient(135deg, #ff993308 0%, #ff993315 100%)', border: '2px solid #ff993330' }}>
                      <div className="flex items-center gap-2 mb-2">
                        <Shield className="w-5 h-5" style={{ color: '#ff9933' }} />
                        <div className="text-xs font-semibold" style={{ color: '#6B7C93' }}>COMPLIANCE STATUS</div>
                      </div>
                      <div className="text-xl font-bold mb-1" style={{ color: '#ff9933' }}>Under Review</div>
                      <div className="text-xs" style={{ color: '#6B7C93' }}>Plot NRPL-001</div>
                    </div>

                    {/* Risk Level */}
                    <div className="p-4 rounded-lg" style={{ background: 'linear-gradient(135deg, #ff993308 0%, #ff993315 100%)', border: '2px solid #ff993330' }}>
                      <div className="flex items-center gap-2 mb-2">
                        <Activity className="w-5 h-5" style={{ color: '#ff9933' }} />
                        <div className="text-xs font-semibold" style={{ color: '#6B7C93' }}>RISK LEVEL</div>
                      </div>
                      <div className="text-xl font-bold mb-1" style={{ color: '#ff9933' }}>Medium</div>
                      <div className="text-xs" style={{ color: '#6B7C93' }}>Requires attention</div>
                    </div>

                    {/* Explanation */}
                    <div className="p-4 rounded-lg" style={{ background: 'linear-gradient(135deg, #f8fafb 0%, #f0f4f8 100%)', border: '2px solid #e3e8ef' }}>
                      <div className="text-xs font-semibold mb-2" style={{ color: '#6B7C93' }}>AI ANALYSIS</div>
                      <p className="text-xs leading-relaxed" style={{ color: '#4A5568' }}>
                        Satellite and sensor analysis detected changes requiring review. A minor boundary discrepancy was identified.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex gap-4">
                    <button
                      className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-white transition-all shadow-md"
                      style={{ background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'linear-gradient(135deg, #001f3f 0%, #003366 100%)';
                        e.currentTarget.style.transform = 'translateY(-1px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'linear-gradient(135deg, #003366 0%, #001f3f 100%)';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }}
                      onClick={() => alert('View detailed AI analysis')}
                    >
                      <FileText className="w-4 h-4" />
                      View Details
                    </button>

                    <button
                      className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all shadow-md"
                      style={{ border: '2px solid #003366', color: '#003366', background: 'white' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#f0f4f8';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'white';
                      }}
                      onClick={() => handleNavClick('user-raise-issue')}
                    >
                      <MessageSquare className="w-4 h-4" />
                      Raise Clarification Request
                    </button>
                  </div>
                </div>
              </div>

              {/* Two Column Layout - Recent Updates */}
              <div className="grid grid-cols-2 gap-8">
                {/* Latest Notices */}
                <div className="bg-white rounded-lg overflow-hidden shadow-md" style={{ border: '2px solid #e3e8ef' }}>
                  <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: '2px solid #e3e8ef', background: 'linear-gradient(135deg, #f8fafb 0%, #ffffff 100%)' }}>
                    <h3 className="font-bold" style={{ color: '#003366' }}>Latest Notices</h3>
                    <button className="text-sm font-medium hover:underline" style={{ color: '#003366' }}>View All →</button>
                  </div>
                  <div className="p-6">
                    <div className="space-y-4">
                      {[
                        {
                          title: 'Annual Compliance Inspection Scheduled',
                          date: '2026-02-10',
                          type: 'Inspection',
                          status: 'info'
                        },
                        {
                          title: 'Minor Boundary Discrepancy Detected',
                          date: '2026-02-08',
                          type: 'Alert',
                          status: 'warning'
                        },
                        {
                          title: 'Payment Due Reminder - Plot NRPL-001',
                          date: '2026-02-05',
                          type: 'Payment',
                          status: 'info'
                        },
                        {
                          title: 'Compliance Certificate Issued',
                          date: '2026-02-01',
                          type: 'Certificate',
                          status: 'success'
                        }
                      ].map((notice, index) => (
                        <div
                          key={index}
                          className="p-4 rounded-lg transition-all hover:shadow-sm"
                          style={{ border: '2px solid #e3e8ef' }}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className="w-2 h-2 rounded-full mt-2 flex-shrink-0"
                              style={{
                                backgroundColor: notice.status === 'success' ? '#138808' : 
                                  notice.status === 'warning' ? '#ff9933' : '#003366'
                              }}
                            />
                            <div className="flex-1">
                              <div className="font-medium text-sm mb-1" style={{ color: '#003366' }}>
                                {notice.title}
                              </div>
                              <div className="flex items-center gap-3 text-xs" style={{ color: '#6B7C93' }}>
                                <span>{notice.type}</span>
                                <span>•</span>
                                <span>{new Date(notice.date).toLocaleDateString('en-IN')}</span>
                              </div>
                            </div>
                            <button className="p-1 rounded hover:bg-gray-50 transition-colors">
                              <Download className="w-4 h-4" style={{ color: '#6B7C93' }} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Recent Complaint Updates */}
                <div className="bg-white rounded-lg overflow-hidden shadow-md" style={{ border: '2px solid #e3e8ef' }}>
                  <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: '2px solid #e3e8ef', background: 'linear-gradient(135deg, #f8fafb 0%, #ffffff 100%)' }}>
                    <h3 className="font-bold" style={{ color: '#003366' }}>Recent Complaint Updates</h3>
                    <button 
                      onClick={() => handleNavClick('user-complaints')}
                      className="text-sm font-medium hover:underline" 
                      style={{ color: '#003366' }}
                    >
                      View All →
                    </button>
                  </div>
                  <div className="p-6">
                    <div className="space-y-4">
                      {[
                        {
                          id: 'CSIDC-2026-0142',
                          title: 'Incorrect Satellite Detection',
                          plot: 'NRPL-001',
                          status: 'Under Review',
                          statusColor: '#ff9933',
                          lastUpdate: '2 hours ago'
                        },
                        {
                          id: 'CSIDC-2026-0128',
                          title: 'Boundary Discrepancy',
                          plot: 'NRPL-002',
                          status: 'Inspection Scheduled',
                          statusColor: '#003366',
                          lastUpdate: '1 day ago'
                        },
                        {
                          id: 'CSIDC-2026-0095',
                          title: 'Utility Connection Issue',
                          plot: 'CG-BHI-2024-0234',
                          status: 'Resolved',
                          statusColor: '#138808',
                          lastUpdate: '3 days ago'
                        }
                      ].map((complaint, index) => (
                        <div
                          key={index}
                          className="p-4 rounded-lg transition-all hover:shadow-sm cursor-pointer"
                          style={{ border: '2px solid #e3e8ef' }}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <div className="font-medium text-sm mb-1" style={{ color: '#003366' }}>
                                {complaint.title}
                              </div>
                              <div className="text-xs mb-2" style={{ color: '#6B7C93' }}>
                                {complaint.id} • Plot: {complaint.plot}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span
                              className="inline-block px-3 py-1 rounded-full text-xs font-medium"
                              style={{
                                backgroundColor: `${complaint.statusColor}15`,
                                color: complaint.statusColor
                              }}
                            >
                              {complaint.status}
                            </span>
                            <span className="text-xs" style={{ color: '#6B7C93' }}>
                              Updated {complaint.lastUpdate}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}