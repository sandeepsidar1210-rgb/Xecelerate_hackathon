import { useState } from 'react';
import { LayoutDashboard, Map, FileText, MessageSquare, Bell, File, User, LogOut, Mail, Phone, Building, MapPin, Calendar, Edit, Save, X } from 'lucide-react';
import csidcLogo from 'figma:asset/ffa8c1ead3f4fef010b0bf27deab0aa98c2711aa.png';

interface UserProfileProps {
  onNavigate: (page: 'user-dashboard' | 'user-plots' | 'user-raise-issue' | 'user-complaints' | 'user-notices' | 'user-documents' | 'user-profile') => void;
  onLogout: () => void;
}

export default function UserProfile({ onNavigate, onLogout }: UserProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    companyName: 'Bhilai Steel Manufacturing Ltd.',
    registrationNumber: 'CIN-U12345MH2015PTC123456',
    email: 'contact@bhilaisteel.com',
    phone: '+91 98765 43210',
    alternatePhone: '+91 98765 43211',
    address: 'Plot No. NRPL-001, Sector 3, Industrial Area',
    city: 'Raipur',
    state: 'Chhattisgarh',
    pincode: '492001',
    gstNumber: '22AAAAA0000A1Z5',
    panNumber: 'AAAAA0000A',
    contactPerson: 'Mr. Rajesh Kumar',
    designation: 'Managing Director',
    businessType: 'Manufacturing',
    yearEstablished: '2015'
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    setIsEditing(false);
    // Save logic here
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset to original data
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
                onClick={() => onNavigate('user-documents')}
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
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium shadow-sm"
                style={{ 
                  background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)',
                  color: '#FFFFFF'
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
              <h1 className="text-xl font-bold" style={{ color: '#003366' }}>Profile</h1>
              <p className="text-sm mt-0.5" style={{ color: '#6B7C93' }}>Manage your company information and contact details</p>
            </div>

            <div className="flex items-center gap-3">
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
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
                  <Edit className="w-4 h-4" />
                  Edit Profile
                </button>
              ) : (
                <>
                  <button
                    onClick={handleCancel}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all shadow-md"
                    style={{ border: '2px solid #e3e8ef', color: '#6B7C93', backgroundColor: 'white' }}
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-white transition-all shadow-md"
                    style={{ background: 'linear-gradient(135deg, #138808 0%, #0d6006 100%)' }}
                  >
                    <Save className="w-4 h-4" />
                    Save Changes
                  </button>
                </>
              )}
            </div>
          </header>

          {/* Scrollable Content */}
          <main className="flex-1 overflow-y-auto">
            <div className="p-8">
              {/* Profile Header Card */}
              <div className="bg-white rounded-lg p-8 mb-6 shadow-md" style={{ border: '2px solid #e3e8ef' }}>
                <div className="flex items-start gap-6">
                  <div className="w-24 h-24 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg, #ff9933 0%, #d4af37 100%)' }}>
                    <Building className="w-12 h-12" style={{ color: '#003366' }} />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-2" style={{ color: '#003366' }}>{formData.companyName}</h2>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2" style={{ color: '#6B7C93' }}>
                        <Building className="w-4 h-4" />
                        <span>{formData.businessType}</span>
                      </div>
                      <div className="flex items-center gap-2" style={{ color: '#6B7C93' }}>
                        <Calendar className="w-4 h-4" />
                        <span>Established {formData.yearEstablished}</span>
                      </div>
                      <div className="flex items-center gap-2" style={{ color: '#6B7C93' }}>
                        <MapPin className="w-4 h-4" />
                        <span>{formData.city}, {formData.state}</span>
                      </div>
                      <div className="flex items-center gap-2" style={{ color: '#6B7C93' }}>
                        <User className="w-4 h-4" />
                        <span>{formData.contactPerson} - {formData.designation}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Company Information */}
              <div className="bg-white rounded-lg p-8 mb-6 shadow-md" style={{ border: '2px solid #e3e8ef' }}>
                <h3 className="font-bold mb-6 pb-3" style={{ color: '#003366', borderBottom: '2px solid #e3e8ef' }}>
                  Company Information
                </h3>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>Company Name</label>
                    <input
                      type="text"
                      value={formData.companyName}
                      onChange={(e) => handleInputChange('companyName', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 rounded-lg focus:outline-none"
                      style={{ 
                        border: '2px solid #e3e8ef', 
                        backgroundColor: isEditing ? '#ffffff' : '#f8fafb',
                        color: '#003366'
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>Registration Number</label>
                    <input
                      type="text"
                      value={formData.registrationNumber}
                      onChange={(e) => handleInputChange('registrationNumber', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 rounded-lg focus:outline-none"
                      style={{ 
                        border: '2px solid #e3e8ef', 
                        backgroundColor: isEditing ? '#ffffff' : '#f8fafb',
                        color: '#003366'
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>GST Number</label>
                    <input
                      type="text"
                      value={formData.gstNumber}
                      onChange={(e) => handleInputChange('gstNumber', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 rounded-lg focus:outline-none"
                      style={{ 
                        border: '2px solid #e3e8ef', 
                        backgroundColor: isEditing ? '#ffffff' : '#f8fafb',
                        color: '#003366'
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>PAN Number</label>
                    <input
                      type="text"
                      value={formData.panNumber}
                      onChange={(e) => handleInputChange('panNumber', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 rounded-lg focus:outline-none"
                      style={{ 
                        border: '2px solid #e3e8ef', 
                        backgroundColor: isEditing ? '#ffffff' : '#f8fafb',
                        color: '#003366'
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>Business Type</label>
                    <input
                      type="text"
                      value={formData.businessType}
                      onChange={(e) => handleInputChange('businessType', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 rounded-lg focus:outline-none"
                      style={{ 
                        border: '2px solid #e3e8ef', 
                        backgroundColor: isEditing ? '#ffffff' : '#f8fafb',
                        color: '#003366'
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>Year Established</label>
                    <input
                      type="text"
                      value={formData.yearEstablished}
                      onChange={(e) => handleInputChange('yearEstablished', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 rounded-lg focus:outline-none"
                      style={{ 
                        border: '2px solid #e3e8ef', 
                        backgroundColor: isEditing ? '#ffffff' : '#f8fafb',
                        color: '#003366'
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="bg-white rounded-lg p-8 mb-6 shadow-md" style={{ border: '2px solid #e3e8ef' }}>
                <h3 className="font-bold mb-6 pb-3" style={{ color: '#003366', borderBottom: '2px solid #e3e8ef' }}>
                  Contact Information
                </h3>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>Email Address</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 rounded-lg focus:outline-none"
                      style={{ 
                        border: '2px solid #e3e8ef', 
                        backgroundColor: isEditing ? '#ffffff' : '#f8fafb',
                        color: '#003366'
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>Phone Number</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 rounded-lg focus:outline-none"
                      style={{ 
                        border: '2px solid #e3e8ef', 
                        backgroundColor: isEditing ? '#ffffff' : '#f8fafb',
                        color: '#003366'
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>Alternate Phone</label>
                    <input
                      type="tel"
                      value={formData.alternatePhone}
                      onChange={(e) => handleInputChange('alternatePhone', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 rounded-lg focus:outline-none"
                      style={{ 
                        border: '2px solid #e3e8ef', 
                        backgroundColor: isEditing ? '#ffffff' : '#f8fafb',
                        color: '#003366'
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>Contact Person</label>
                    <input
                      type="text"
                      value={formData.contactPerson}
                      onChange={(e) => handleInputChange('contactPerson', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 rounded-lg focus:outline-none"
                      style={{ 
                        border: '2px solid #e3e8ef', 
                        backgroundColor: isEditing ? '#ffffff' : '#f8fafb',
                        color: '#003366'
                      }}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>Designation</label>
                    <input
                      type="text"
                      value={formData.designation}
                      onChange={(e) => handleInputChange('designation', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 rounded-lg focus:outline-none"
                      style={{ 
                        border: '2px solid #e3e8ef', 
                        backgroundColor: isEditing ? '#ffffff' : '#f8fafb',
                        color: '#003366'
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Address Information */}
              <div className="bg-white rounded-lg p-8 shadow-md" style={{ border: '2px solid #e3e8ef' }}>
                <h3 className="font-bold mb-6 pb-3" style={{ color: '#003366', borderBottom: '2px solid #e3e8ef' }}>
                  Address Information
                </h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>Address</label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 rounded-lg focus:outline-none"
                      style={{ 
                        border: '2px solid #e3e8ef', 
                        backgroundColor: isEditing ? '#ffffff' : '#f8fafb',
                        color: '#003366'
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>City</label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 rounded-lg focus:outline-none"
                      style={{ 
                        border: '2px solid #e3e8ef', 
                        backgroundColor: isEditing ? '#ffffff' : '#f8fafb',
                        color: '#003366'
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>State</label>
                    <input
                      type="text"
                      value={formData.state}
                      onChange={(e) => handleInputChange('state', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 rounded-lg focus:outline-none"
                      style={{ 
                        border: '2px solid #e3e8ef', 
                        backgroundColor: isEditing ? '#ffffff' : '#f8fafb',
                        color: '#003366'
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>PIN Code</label>
                    <input
                      type="text"
                      value={formData.pincode}
                      onChange={(e) => handleInputChange('pincode', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 rounded-lg focus:outline-none"
                      style={{ 
                        border: '2px solid #e3e8ef', 
                        backgroundColor: isEditing ? '#ffffff' : '#f8fafb',
                        color: '#003366'
                      }}
                    />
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
