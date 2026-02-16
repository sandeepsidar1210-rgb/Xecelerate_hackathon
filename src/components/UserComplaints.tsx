import { useState } from 'react';
import { LayoutDashboard, Map, FileText, MessageSquare, Bell, File, User, LogOut, Search, Eye, Filter } from 'lucide-react';
import csidcLogo from 'figma:asset/ffa8c1ead3f4fef010b0bf27deab0aa98c2711aa.png';

interface Complaint {
  complaintId: string;
  plotId: string;
  issueType: string;
  submissionDate: string;
  status: 'Submitted' | 'Under Review' | 'Inspection Scheduled' | 'Resolved' | 'Rejected';
  lastUpdated: string;
  statusColor: string;
}

interface UserComplaintsProps {
  onNavigate: (page: 'user-dashboard' | 'user-plots' | 'user-raise-issue' | 'user-complaints' | 'user-notices') => void;
  onLogout: () => void;
  onViewComplaint?: (complaintId: string) => void;
}

const complaints: Complaint[] = [
  {
    complaintId: 'CSIDC-2026-0142',
    plotId: 'NRPL-001',
    issueType: 'Incorrect Satellite Detection',
    submissionDate: '2026-02-10',
    status: 'Under Review',
    lastUpdated: '2 hours ago',
    statusColor: '#ff9933'
  },
  {
    complaintId: 'CSIDC-2026-0128',
    plotId: 'NRPL-002',
    issueType: 'Boundary Discrepancy',
    submissionDate: '2026-02-08',
    status: 'Inspection Scheduled',
    lastUpdated: '1 day ago',
    statusColor: '#003366'
  },
  {
    complaintId: 'CSIDC-2026-0095',
    plotId: 'CG-BHI-2024-0234',
    issueType: 'Utility Issue',
    submissionDate: '2026-02-01',
    status: 'Resolved',
    lastUpdated: '3 days ago',
    statusColor: '#138808'
  },
  {
    complaintId: 'CSIDC-2026-0067',
    plotId: 'NRPL-001',
    issueType: 'Payment Dispute',
    submissionDate: '2026-01-25',
    status: 'Rejected',
    lastUpdated: '1 week ago',
    statusColor: '#c41e3a'
  },
  {
    complaintId: 'CSIDC-2026-0032',
    plotId: 'NRPL-002',
    issueType: 'Encroachment Complaint',
    submissionDate: '2026-01-15',
    status: 'Submitted',
    lastUpdated: '2 weeks ago',
    statusColor: '#6B7C93'
  }
];

export default function UserComplaints({ onNavigate, onLogout, onViewComplaint }: UserComplaintsProps) {
  const [activePage] = useState('user-complaints');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredComplaints = complaints.filter(complaint => {
    if (statusFilter !== 'All' && complaint.status !== statusFilter) return false;
    if (searchQuery && !complaint.complaintId.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !complaint.plotId.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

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
                onClick={() => onNavigate('user-plots')}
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
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium shadow-sm"
                style={{ 
                  background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)',
                  color: '#FFFFFF'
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

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top Bar */}
          <header className="bg-white px-8 py-4 flex items-center justify-between" style={{ borderBottom: '3px solid #003366' }}>
            <div>
              <h1 className="text-xl font-bold" style={{ color: '#003366' }}>My Complaints</h1>
              <p className="text-sm mt-0.5" style={{ color: '#6B7C93' }}>Track your submitted grievances and their resolution status</p>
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
                  { label: 'Total Complaints', value: complaints.length, color: '#003366' },
                  { label: 'Under Review', value: complaints.filter(c => c.status === 'Under Review').length, color: '#ff9933' },
                  { label: 'Resolved', value: complaints.filter(c => c.status === 'Resolved').length, color: '#138808' },
                  { label: 'Rejected', value: complaints.filter(c => c.status === 'Rejected').length, color: '#c41e3a' }
                ].map((stat, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-lg p-5 shadow-md transition-all"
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
                    <div className="text-3xl font-bold mb-1" style={{ color: stat.color }}>{stat.value}</div>
                    <div className="text-sm" style={{ color: '#6B7C93' }}>{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Filters */}
              <div className="bg-white rounded-lg p-4 mb-6 shadow-md" style={{ border: '2px solid #e3e8ef' }}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by Complaint ID or Plot ID..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg focus:outline-none"
                      style={{ border: '2px solid #e3e8ef', backgroundColor: '#f8fafb' }}
                    />
                  </div>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg focus:outline-none"
                    style={{ border: '2px solid #e3e8ef', backgroundColor: '#f8fafb' }}
                  >
                    <option>All</option>
                    <option>Submitted</option>
                    <option>Under Review</option>
                    <option>Inspection Scheduled</option>
                    <option>Resolved</option>
                    <option>Rejected</option>
                  </select>
                </div>
              </div>

              {/* Complaints Table */}
              <div className="bg-white rounded-lg overflow-hidden shadow-md" style={{ border: '2px solid #e3e8ef' }}>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr style={{ background: 'linear-gradient(135deg, #f8fafb 0%, #ffffff 100%)', borderBottom: '2px solid #e3e8ef' }}>
                        <th className="px-6 py-4 text-left text-sm font-bold" style={{ color: '#003366' }}>Complaint ID</th>
                        <th className="px-6 py-4 text-left text-sm font-bold" style={{ color: '#003366' }}>Plot ID</th>
                        <th className="px-6 py-4 text-left text-sm font-bold" style={{ color: '#003366' }}>Issue Type</th>
                        <th className="px-6 py-4 text-left text-sm font-bold" style={{ color: '#003366' }}>Submission Date</th>
                        <th className="px-6 py-4 text-left text-sm font-bold" style={{ color: '#003366' }}>Status</th>
                        <th className="px-6 py-4 text-left text-sm font-bold" style={{ color: '#003366' }}>Last Updated</th>
                        <th className="px-6 py-4 text-left text-sm font-bold" style={{ color: '#003366' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredComplaints.map((complaint, index) => (
                        <tr 
                          key={index} 
                          className="transition-colors"
                          style={{ borderBottom: '1px solid #e3e8ef' }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafb'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <td className="px-6 py-4">
                            <span className="font-mono text-sm font-medium" style={{ color: '#003366' }}>
                              {complaint.complaintId}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm" style={{ color: '#6B7C93' }}>{complaint.plotId}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm" style={{ color: '#003366' }}>{complaint.issueType}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm" style={{ color: '#6B7C93' }}>
                              {new Date(complaint.submissionDate).toLocaleDateString('en-IN')}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className="inline-block px-3 py-1 rounded-full text-xs font-medium"
                              style={{
                                backgroundColor: `${complaint.statusColor}15`,
                                color: complaint.statusColor
                              }}
                            >
                              {complaint.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm" style={{ color: '#6B7C93' }}>{complaint.lastUpdated}</span>
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => onViewComplaint?.(complaint.complaintId)}
                              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-sm"
                              style={{ background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)', color: 'white' }}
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
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
