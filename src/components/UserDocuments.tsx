import { useState } from 'react';
import { LayoutDashboard, Map, FileText, MessageSquare, Bell, File, User, LogOut, Download, Eye, Upload, Calendar, CheckCircle } from 'lucide-react';
import csidcLogo from 'figma:asset/ffa8c1ead3f4fef010b0bf27deab0aa98c2711aa.png';

interface Document {
  id: string;
  name: string;
  category: 'Allotment' | 'Compliance' | 'Payment' | 'Certificate' | 'Report' | 'Legal';
  uploadDate: string;
  size: string;
  plotId?: string;
  status: 'Verified' | 'Pending' | 'Expired';
  expiryDate?: string;
  statusColor: string;
}

interface UserDocumentsProps {
  onNavigate: (page: 'user-dashboard' | 'user-plots' | 'user-raise-issue' | 'user-complaints' | 'user-notices' | 'user-documents' | 'user-profile') => void;
  onLogout: () => void;
}

const documents: Document[] = [
  {
    id: 'DOC-001',
    name: 'Plot Allotment Letter',
    category: 'Allotment',
    uploadDate: '2020-03-15',
    size: '2.4 MB',
    plotId: 'NRPL-001',
    status: 'Verified',
    statusColor: '#138808'
  },
  {
    id: 'DOC-002',
    name: 'Annual Compliance Certificate 2025',
    category: 'Compliance',
    uploadDate: '2025-12-20',
    size: '1.8 MB',
    plotId: 'NRPL-001',
    status: 'Verified',
    expiryDate: '2026-12-31',
    statusColor: '#138808'
  },
  {
    id: 'DOC-003',
    name: 'Payment Receipt - Q4 2025',
    category: 'Payment',
    uploadDate: '2025-11-28',
    size: '845 KB',
    plotId: 'NRPL-001',
    status: 'Verified',
    statusColor: '#138808'
  },
  {
    id: 'DOC-004',
    name: 'Environmental Clearance Certificate',
    category: 'Certificate',
    uploadDate: '2020-05-10',
    size: '3.2 MB',
    plotId: 'CG-BHI-2024-0234',
    status: 'Verified',
    expiryDate: '2027-05-10',
    statusColor: '#138808'
  },
  {
    id: 'DOC-005',
    name: 'Building Plan Approval',
    category: 'Legal',
    uploadDate: '2021-07-22',
    size: '5.6 MB',
    plotId: 'NRPL-002',
    status: 'Verified',
    statusColor: '#138808'
  },
  {
    id: 'DOC-006',
    name: 'Fire Safety Certificate',
    category: 'Certificate',
    uploadDate: '2023-02-15',
    size: '1.2 MB',
    plotId: 'NRPL-001',
    status: 'Expired',
    expiryDate: '2026-02-15',
    statusColor: '#c41e3a'
  },
  {
    id: 'DOC-007',
    name: 'Satellite Monitoring Report - Jan 2026',
    category: 'Report',
    uploadDate: '2026-02-05',
    size: '4.3 MB',
    plotId: 'NRPL-001',
    status: 'Pending',
    statusColor: '#ff9933'
  }
];

export default function UserDocuments({ onNavigate, onLogout }: UserDocumentsProps) {
  const [categoryFilter, setCategoryFilter] = useState('All');

  const filteredDocuments = documents.filter(doc => {
    if (categoryFilter !== 'All' && doc.category !== categoryFilter) return false;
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
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium shadow-sm"
                style={{ 
                  background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)',
                  color: '#FFFFFF'
                }}
              >
                <File className="w-5 h-5" />
                <span>Documents</span>
              </button>

              <button 
                onClick={() => onNavigate('user-profile')}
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
              <h1 className="text-xl font-bold" style={{ color: '#003366' }}>Documents</h1>
              <p className="text-sm mt-0.5" style={{ color: '#6B7C93' }}>Manage and access your industrial plot documents</p>
            </div>

            <div className="flex items-center gap-4">
              <button 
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
                <Upload className="w-4 h-4" />
                Upload Document
              </button>
            </div>
          </header>

          {/* Scrollable Content */}
          <main className="flex-1 overflow-y-auto">
            <div className="p-8">
              {/* Summary Stats */}
              <div className="grid grid-cols-4 gap-6 mb-8">
                {[
                  { label: 'Total Documents', value: documents.length, color: '#003366' },
                  { label: 'Verified', value: documents.filter(d => d.status === 'Verified').length, color: '#138808' },
                  { label: 'Pending', value: documents.filter(d => d.status === 'Pending').length, color: '#ff9933' },
                  { label: 'Expired', value: documents.filter(d => d.status === 'Expired').length, color: '#c41e3a' }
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

              {/* Filter */}
              <div className="bg-white rounded-lg p-4 mb-6 shadow-md" style={{ border: '2px solid #e3e8ef' }}>
                <div className="flex items-center gap-4">
                  <label className="text-sm font-medium" style={{ color: '#003366' }}>Filter by Category:</label>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="px-4 py-2.5 rounded-lg focus:outline-none"
                    style={{ border: '2px solid #e3e8ef', backgroundColor: '#f8fafb' }}
                  >
                    <option>All</option>
                    <option>Allotment</option>
                    <option>Compliance</option>
                    <option>Payment</option>
                    <option>Certificate</option>
                    <option>Report</option>
                    <option>Legal</option>
                  </select>
                </div>
              </div>

              {/* Documents Grid */}
              <div className="grid grid-cols-1 gap-4">
                {filteredDocuments.map((doc, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-lg p-6 shadow-md transition-all"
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
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div 
                          className="w-14 h-14 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: '#00336615' }}
                        >
                          <FileText className="w-7 h-7" style={{ color: '#003366' }} />
                        </div>

                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-bold" style={{ color: '#003366' }}>{doc.name}</h3>
                            <span
                              className="inline-block px-2.5 py-1 rounded-full text-xs font-medium"
                              style={{
                                backgroundColor: `${doc.statusColor}15`,
                                color: doc.statusColor
                              }}
                            >
                              {doc.status}
                            </span>
                          </div>

                          <div className="grid grid-cols-4 gap-6 text-sm mb-3">
                            <div>
                              <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Category</div>
                              <div className="font-medium" style={{ color: '#003366' }}>{doc.category}</div>
                            </div>
                            <div>
                              <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Upload Date</div>
                              <div className="font-medium" style={{ color: '#003366' }}>
                                {new Date(doc.uploadDate).toLocaleDateString('en-IN')}
                              </div>
                            </div>
                            <div>
                              <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>File Size</div>
                              <div className="font-medium" style={{ color: '#003366' }}>{doc.size}</div>
                            </div>
                            {doc.plotId && (
                              <div>
                                <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Plot ID</div>
                                <div className="font-medium font-mono text-xs" style={{ color: '#003366' }}>{doc.plotId}</div>
                              </div>
                            )}
                          </div>

                          {doc.expiryDate && (
                            <div className="flex items-center gap-2 text-xs" style={{ color: '#6B7C93' }}>
                              <Calendar className="w-3.5 h-3.5" />
                              <span>Expiry: {new Date(doc.expiryDate).toLocaleDateString('en-IN')}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          className="p-2 rounded-lg transition-all"
                          style={{ border: '2px solid #e3e8ef' }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#f0f4f8';
                            e.currentTarget.style.borderColor = '#003366';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.borderColor = '#e3e8ef';
                          }}
                        >
                          <Eye className="w-4 h-4" style={{ color: '#003366' }} />
                        </button>
                        <button
                          className="p-2 rounded-lg transition-all"
                          style={{ border: '2px solid #e3e8ef' }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#f0f4f8';
                            e.currentTarget.style.borderColor = '#003366';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.borderColor = '#e3e8ef';
                          }}
                        >
                          <Download className="w-4 h-4" style={{ color: '#003366' }} />
                        </button>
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
