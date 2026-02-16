import { useState } from 'react';
import { LayoutDashboard, Map, FileText, MessageSquare, Bell, File, User, LogOut, Upload, CheckCircle, AlertCircle } from 'lucide-react';
import csidcLogo from 'figma:asset/ffa8c1ead3f4fef010b0bf27deab0aa98c2711aa.png';

interface UserRaiseIssueProps {
  onNavigate: (page: 'user-dashboard' | 'user-plots' | 'user-raise-issue' | 'user-complaints' | 'user-notices' | 'user-documents' | 'user-profile') => void;
  onLogout: () => void;
}

export default function UserRaiseIssue({ onNavigate, onLogout }: UserRaiseIssueProps) {
  const [activePage] = useState('user-raise-issue');
  const [selectedPlot, setSelectedPlot] = useState('');
  const [issueCategory, setIssueCategory] = useState('');
  const [description, setDescription] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [generatedId, setGeneratedId] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Generate complaint ID
    const complaintId = `CSIDC-2026-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
    setGeneratedId(complaintId);
    setShowSuccess(true);

    // Reset form after 5 seconds
    setTimeout(() => {
      setShowSuccess(false);
      setSelectedPlot('');
      setIssueCategory('');
      setDescription('');
      setContactEmail('');
      setContactPhone('');
    }, 5000);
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
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium shadow-sm"
                style={{ 
                  background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)',
                  color: '#FFFFFF'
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
              <h1 className="text-xl font-bold" style={{ color: '#003366' }}>Raise a Grievance / Report an Issue</h1>
              <p className="text-sm mt-0.5" style={{ color: '#6B7C93' }}>Submit your concerns and we'll address them promptly</p>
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
              {/* Success Message */}
              {showSuccess && (
                <div 
                  className="rounded-lg p-6 mb-8 shadow-md animate-fade-in"
                  style={{ backgroundColor: '#e8f5e9', border: '2px solid #138808' }}
                >
                  <div className="flex items-start gap-4">
                    <CheckCircle className="w-6 h-6 flex-shrink-0" style={{ color: '#138808' }} />
                    <div>
                      <h3 className="font-bold mb-2" style={{ color: '#138808' }}>
                        Your grievance has been registered successfully!
                      </h3>
                      <p className="text-sm mb-2" style={{ color: '#138808' }}>
                        Complaint ID: <span className="font-mono font-bold">{generatedId}</span>
                      </p>
                      <p className="text-sm" style={{ color: '#138808' }}>
                        Our team will review your complaint and contact you within 2-3 business days.
                        You can track the status in the "My Complaints" section.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Info Alert */}
              <div 
                className="rounded-lg p-4 mb-8 shadow-md"
                style={{ backgroundColor: '#e3f2fd', border: '2px solid #003366' }}
              >
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: '#003366' }} />
                  <div className="text-sm" style={{ color: '#003366' }}>
                    <strong>Note:</strong> Please provide accurate information and supporting documents for faster resolution.
                    All complaints are processed within 7 working days.
                  </div>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit}>
                <div className="bg-white rounded-lg p-8 shadow-md" style={{ border: '2px solid #e3e8ef' }}>
                  <div className="space-y-6">
                    {/* Select Plot */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>
                        Select Plot <span style={{ color: '#c41e3a' }}>*</span>
                      </label>
                      <select
                        value={selectedPlot}
                        onChange={(e) => setSelectedPlot(e.target.value)}
                        required
                        className="w-full px-4 py-3 rounded-lg focus:outline-none transition-all"
                        style={{ border: '2px solid #e3e8ef', backgroundColor: '#f8fafb' }}
                      >
                        <option value="">Select a plot...</option>
                        <option value="NRPL-001">NRPL-001 - Sector 3, Industrial Area</option>
                        <option value="NRPL-002">NRPL-002 - Urla Industrial Complex</option>
                        <option value="CG-BHI-2024-0234">CG-BHI-2024-0234 - Bhilai Industrial Complex</option>
                      </select>
                    </div>

                    {/* Issue Category */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>
                        Issue Category <span style={{ color: '#c41e3a' }}>*</span>
                      </label>
                      <select
                        value={issueCategory}
                        onChange={(e) => setIssueCategory(e.target.value)}
                        required
                        className="w-full px-4 py-3 rounded-lg focus:outline-none transition-all"
                        style={{ border: '2px solid #e3e8ef', backgroundColor: '#f8fafb' }}
                      >
                        <option value="">Select category...</option>
                        <option value="boundary">Boundary Discrepancy</option>
                        <option value="satellite">Incorrect Satellite Detection</option>
                        <option value="encroachment">Encroachment Complaint</option>
                        <option value="utility">Utility Issue</option>
                        <option value="payment">Payment Dispute</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    {/* Description */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>
                        Description <span style={{ color: '#c41e3a' }}>*</span>
                      </label>
                      <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                        rows={6}
                        placeholder="Please provide detailed information about your issue..."
                        className="w-full px-4 py-3 rounded-lg focus:outline-none transition-all resize-none"
                        style={{ border: '2px solid #e3e8ef', backgroundColor: '#f8fafb' }}
                      />
                      <div className="text-xs mt-1" style={{ color: '#6B7C93' }}>
                        Minimum 50 characters required
                      </div>
                    </div>

                    {/* File Upload Section */}
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>
                          Upload Documents (Optional)
                        </label>
                        <div 
                          className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all hover:bg-gray-50"
                          style={{ borderColor: '#e3e8ef' }}
                        >
                          <Upload className="w-8 h-8 mx-auto mb-2" style={{ color: '#6B7C93' }} />
                          <div className="text-sm font-medium mb-1" style={{ color: '#003366' }}>
                            Click to upload documents
                          </div>
                          <div className="text-xs" style={{ color: '#6B7C93' }}>
                            PDF, DOC, DOCX up to 10MB
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>
                          Upload Images (Optional)
                        </label>
                        <div 
                          className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all hover:bg-gray-50"
                          style={{ borderColor: '#e3e8ef' }}
                        >
                          <Upload className="w-8 h-8 mx-auto mb-2" style={{ color: '#6B7C93' }} />
                          <div className="text-sm font-medium mb-1" style={{ color: '#003366' }}>
                            Click to upload images
                          </div>
                          <div className="text-xs" style={{ color: '#6B7C93' }}>
                            JPG, PNG up to 5MB
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Contact Details */}
                    <div className="pt-6" style={{ borderTop: '2px solid #e3e8ef' }}>
                      <h3 className="font-bold mb-4" style={{ color: '#003366' }}>Contact Details</h3>
                      
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>
                            Email Address <span style={{ color: '#c41e3a' }}>*</span>
                          </label>
                          <input
                            type="email"
                            value={contactEmail}
                            onChange={(e) => setContactEmail(e.target.value)}
                            required
                            placeholder="your.email@example.com"
                            className="w-full px-4 py-3 rounded-lg focus:outline-none transition-all"
                            style={{ border: '2px solid #e3e8ef', backgroundColor: '#f8fafb' }}
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>
                            Phone Number <span style={{ color: '#c41e3a' }}>*</span>
                          </label>
                          <input
                            type="tel"
                            value={contactPhone}
                            onChange={(e) => setContactPhone(e.target.value)}
                            required
                            placeholder="+91 XXXXX XXXXX"
                            className="w-full px-4 py-3 rounded-lg focus:outline-none transition-all"
                            style={{ border: '2px solid #e3e8ef', backgroundColor: '#f8fafb' }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Submit Buttons */}
                    <div className="flex items-center gap-4 pt-6" style={{ borderTop: '2px solid #e3e8ef' }}>
                      <button
                        type="submit"
                        className="px-8 py-3 rounded-lg font-medium text-white transition-all shadow-md"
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
                        Submit Grievance
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPlot('');
                          setIssueCategory('');
                          setDescription('');
                          setContactEmail('');
                          setContactPhone('');
                        }}
                        className="px-8 py-3 rounded-lg font-medium transition-all shadow-md"
                        style={{ border: '2px solid #e3e8ef', color: '#6B7C93', backgroundColor: 'white' }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#f8fafb';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'white';
                        }}
                      >
                        Clear Form
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}