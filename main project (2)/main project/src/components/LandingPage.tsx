import { MapPin, Shield, Satellite, FileText, ChevronRight, Menu, Phone, Mail, Building2, TrendingUp, AlertTriangle, CheckCircle, X, Download, HelpCircle, BookOpen, Lock, FileCheck } from 'lucide-react';
import Sentinel2LandingMap from './Sentinel2LandingMap';
import csidcLogo from 'figma:asset/ffa8c1ead3f4fef010b0bf27deab0aa98c2711aa.png';
import { useState } from 'react';

interface LandingPageProps {
  onLoginClick: () => void;
  onNavigate: (page: 'landing' | 'dashboard' | 'theme-demo') => void;
}

// Modal types
type ModalType = 'about' | 'policies' | 'downloads' | 'help' | 'documentation' | 'privacy' | 'terms' | null;

export default function LandingPage({ onLoginClick, onNavigate }: LandingPageProps) {
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  const translations = {
    en: {
      header: {
        orgNameHindi: 'छत्तीसगढ़ राज्य औद्योगिक विकास निगम',
        orgNameEnglish: 'Chhattisgarh State Industrial Development Corporation',
        govtIndia: 'भारत सरकार | Government of India',
        helpline: 'Helpline',
        login: 'अधिकारी लॉगिन | Officer Login'
      },
      nav: {
        home: 'HOME',
        about: 'ABOUT',
        monitoring: 'MONITORING',
        features: 'FEATURES',
        contact: 'CONTACT',
        language: 'Language:'
      },
      hero: {
        badge: 'Satellite-Based Monitoring System',
        title1: 'Automated Industrial Land',
        title2: 'Monitoring & Compliance System',
        description: 'Advanced GIS-based monitoring platform for real-time detection of encroachments, unauthorized construction, and compliance violations across Chhattisgarh\'s industrial areas.',
        dashboardBtn: 'Access Dashboard',
        areasBtn: 'View Industrial Areas',
        totalPlots: 'Total Plots',
        compliance: 'Compliance',
        violations: 'Violations'
      },
      features: {
        badge: 'System Capabilities',
        title: 'Advanced Monitoring Features',
        description: 'Comprehensive compliance management and satellite monitoring tools designed for efficient governance',
        feature1Title: 'Satellite Monitoring',
        feature1Desc: 'Real-time satellite imagery analysis for automated detection of land use violations',
        feature2Title: 'GIS Mapping',
        feature2Desc: 'Precise geographic information system integration for accurate boundary verification',
        feature3Title: 'Compliance Tracking',
        feature3Desc: 'Automated compliance monitoring with instant alerts for violations and encroachments',
        feature4Title: 'Automated Reporting',
        feature4Desc: 'Generate comprehensive violation reports and legal notices automatically',
        feature5Title: 'Multi-level Access',
        feature5Desc: 'Role-based access control for officers, admins, inspection teams, and legal departments',
        feature6Title: 'Historical Analysis',
        feature6Desc: 'Track changes over time with historical satellite imagery comparison and trends'
      },
      footer: {
        quickLinks: 'Quick Links',
        aboutCsidc: 'About CSIDC',
        industrialAreas: 'Industrial Areas',
        policies: 'Policies & Guidelines',
        downloads: 'Downloads',
        support: 'Support',
        helpCenter: 'Help Center',
        documentation: 'Documentation',
        privacy: 'Privacy Policy',
        terms: 'Terms of Service',
        contactUs: 'Contact Us',
        helplineLabel: 'Helpline',
        tollFree: '(Toll-Free)',
        email: 'Email',
        copyright: '© 2024 Chhattisgarh State Industrial Development Corporation | All Rights Reserved',
        designed: 'Designed & Developed for CSIDC Hackathon 2024'
      }
    },
    hi: {
      header: {
        orgNameHindi: 'छत्तीसगढ़ राज्य औद्योगिक विकास निगम',
        orgNameEnglish: 'Chhattisgarh State Industrial Development Corporation',
        govtIndia: 'भारत सरकार | Government of India',
        helpline: 'हेल्पलाइन',
        login: 'अधिकारी लॉगिन'
      },
      nav: {
        home: 'मुख्य पृष्ठ',
        about: 'परिचय',
        monitoring: 'निगरानी',
        features: 'विशेषताएं',
        contact: 'संपर्क करें',
        language: 'भाषा:'
      },
      hero: {
        badge: 'उपग्रह-आधारित निगरानी प्रणाली',
        title1: 'स्वचालित औद्योगिक भूमि',
        title2: 'निगरानी और अनुपालन प्रणाली',
        description: 'छत्तीसगढ़ के औद्योगिक क्षेत्रों में अतिक्रमण, अनधिकृत निर्माण और अनुपालन उल्लंघन का वास्तविक समय पता लगाने के लिए उन्नत जीआईएस-आधारित निगरानी मंच।',
        dashboardBtn: 'डैशबोर्ड देखें',
        areasBtn: 'औद्योगिक क्षेत्र देखें',
        totalPlots: 'कुल भूखंड',
        compliance: 'अनुपालन',
        violations: 'उल्लंघन'
      },
      features: {
        badge: 'प्रणाली क्षमताएं',
        title: 'उन्नत निगरानी सुविधाएं',
        description: 'कुशल प्रशासन के लिए डिज़ाइन किए गए व्यापक अनुपालन प्रबंधन और उपग्रह निगरानी उपकरण',
        feature1Title: 'उपग्रह निगरानी',
        feature1Desc: 'भूमि उपयोग उल्लंघन का स्वचालित पता लगाने के लिए वास्तविक समय उपग्रह छवि विश्लेषण',
        feature2Title: 'जीआईएस मानचित्रण',
        feature2Desc: 'सटीक सीमा सत्यापन के लिए सटीक भौगोलिक सूचना प्रणाली एकीकरण',
        feature3Title: 'अनुपालन ट्रैकिंग',
        feature3Desc: 'उल्लंघन और अतिक्रमण के लिए तत्काल अलर्ट के साथ स्वचालित अनुपालन निगरानी',
        feature4Title: 'स्वचालित रिपोर्टिंग',
        feature4Desc: 'व्यापक उल्लंघन रिपोर्ट और कानूनी नोटिस स्वचालित रूप से तैयार करें',
        feature5Title: 'बहु-स्तरीय पहुंच',
        feature5Desc: 'अधिकारियों, प्रशासकों, निरीक्षण टीमों और कानूनी विभागों के लिए भूमिका-आधारित पहुंच नियंत्रण',
        feature6Title: 'ऐतिहासिक विश्लेषण',
        feature6Desc: 'ऐतिहासिक उपग्रह छवियों की तुलना और रुझानों के साथ समय के साथ परिवर्तनों को ट्रैक करें'
      },
      footer: {
        quickLinks: 'त्वरित लिंक',
        aboutCsidc: 'सीएसआईडीसी के बारे में',
        industrialAreas: 'औद्योगिक क्षेत्र',
        policies: 'नीतियां और दिशानिर्देश',
        downloads: 'डाउनलोड',
        support: 'समर्थन',
        helpCenter: 'सहायता केंद्र',
        documentation: 'दस्तावेज़ीकरण',
        privacy: 'गोपनीयता नीति',
        terms: 'सेवा की शर्तें',
        contactUs: 'संपर्क करें',
        helplineLabel: 'हेल्पलाइन',
        tollFree: '(टोल-फ्री)',
        email: 'ईमेल',
        copyright: '© 2024 छत्तीसगढ़ राज्य औद्योगिक विकास निगम | सर्वाधिकार सुरक्षित',
        designed: 'सीएसआईडीसी हैकथॉन 2024 के लिए डिज़ाइन और विकसित'
      }
    }
  };

  const t = translations[language];

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Modal content generator
  const getModalContent = () => {
    switch (activeModal) {
      case 'about':
        return {
          title: language === 'en' ? 'About CSIDC' : 'सीएसआईडीसी के बारे में',
          icon: <Building2 className="w-6 h-6" />,
          content: (
            <div className="space-y-4 text-sm" style={{ color: '#1F3A5F' }}>
              <p>
                <strong>Chhattisgarh State Industrial Development Corporation (CSIDC)</strong> was established in 2001 
                under the Companies Act to promote industrial development in the state of Chhattisgarh.
              </p>
              <p>
                CSIDC is the nodal agency for industrial infrastructure development and provides land allotment 
                to industries in various industrial areas across the state.
              </p>
              <h4 className="font-bold mt-4">Key Functions:</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>Development and management of industrial areas</li>
                <li>Allotment of industrial plots to entrepreneurs</li>
                <li>Providing common facilities and infrastructure</li>
                <li>Monitoring compliance with land use regulations</li>
                <li>Promoting sustainable industrial development</li>
              </ul>
              <h4 className="font-bold mt-4">Headquarters:</h4>
              <p>Ring Road No. 1, Telibandha, Raipur, Chhattisgarh - 492001</p>
            </div>
          )
        };
      case 'policies':
        return {
          title: language === 'en' ? 'Policies & Guidelines' : 'नीतियां और दिशानिर्देश',
          icon: <FileCheck className="w-6 h-6" />,
          content: (
            <div className="space-y-4 text-sm" style={{ color: '#1F3A5F' }}>
              <h4 className="font-bold">Industrial Land Allotment Policy 2019</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>Minimum 33% green cover/plantation required in all industrial plots</li>
                <li>Construction must be within approved plot boundaries only</li>
                <li>Environmental Clearance mandatory for polluting industries</li>
                <li>Fire safety NOC required before operations</li>
              </ul>
              <h4 className="font-bold mt-4">Encroachment Policy</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>Zero tolerance for unauthorized construction</li>
                <li>Monthly satellite monitoring for violation detection</li>
                <li>15-day notice period for compliance</li>
                <li>Legal action for non-compliance</li>
              </ul>
              <h4 className="font-bold mt-4">Vegetation Compliance</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>Minimum 10% vegetation index (NDVI) required</li>
                <li>Annual plantation audit mandatory</li>
                <li>Compensatory plantation for violations</li>
              </ul>
            </div>
          )
        };
      case 'downloads':
        return {
          title: language === 'en' ? 'Downloads' : 'डाउनलोड',
          icon: <Download className="w-6 h-6" />,
          content: (
            <div className="space-y-3 text-sm">
              {[
                { name: 'Industrial Land Allotment Application Form', size: '245 KB', type: 'PDF' },
                { name: 'Environmental Compliance Checklist', size: '128 KB', type: 'PDF' },
                { name: 'Plot Boundary Guidelines', size: '512 KB', type: 'PDF' },
                { name: 'Vegetation Compliance Report Template', size: '89 KB', type: 'DOCX' },
                { name: 'Fire Safety NOC Application', size: '156 KB', type: 'PDF' },
                { name: 'Industry Registration Form', size: '198 KB', type: 'PDF' },
              ].map((doc, idx) => (
                <button
                  key={idx}
                  onClick={() => alert(`Downloading: ${doc.name}`)}
                  className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors text-left"
                  style={{ border: '1px solid #e3e8ef' }}
                >
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5" style={{ color: '#C62828' }} />
                    <div>
                      <div className="font-medium" style={{ color: '#003366' }}>{doc.name}</div>
                      <div className="text-xs" style={{ color: '#6B7C93' }}>{doc.type} • {doc.size}</div>
                    </div>
                  </div>
                  <Download className="w-4 h-4" style={{ color: '#003366' }} />
                </button>
              ))}
            </div>
          )
        };
      case 'help':
        return {
          title: language === 'en' ? 'Help Center' : 'सहायता केंद्र',
          icon: <HelpCircle className="w-6 h-6" />,
          content: (
            <div className="space-y-4 text-sm" style={{ color: '#1F3A5F' }}>
              <h4 className="font-bold">Frequently Asked Questions</h4>
              <div className="space-y-3">
                <div className="p-3 rounded-lg" style={{ background: '#f5f7fa' }}>
                  <p className="font-medium">How do I apply for industrial land?</p>
                  <p className="text-xs mt-1" style={{ color: '#6B7C93' }}>
                    Visit the CSIDC office or apply online through the Single Window Portal with required documents.
                  </p>
                </div>
                <div className="p-3 rounded-lg" style={{ background: '#f5f7fa' }}>
                  <p className="font-medium">What is the minimum plot size available?</p>
                  <p className="text-xs mt-1" style={{ color: '#6B7C93' }}>
                    Minimum plot size varies by industrial area, typically starting from 500 sq.m.
                  </p>
                </div>
                <div className="p-3 rounded-lg" style={{ background: '#f5f7fa' }}>
                  <p className="font-medium">How to report encroachment?</p>
                  <p className="text-xs mt-1" style={{ color: '#6B7C93' }}>
                    Call helpline 1800-233-4567 or email support@csidc.gov.in with plot details.
                  </p>
                </div>
              </div>
              <div className="mt-4 p-3 rounded-lg" style={{ background: '#fff3e0', border: '1px solid #ff9933' }}>
                <p className="font-medium" style={{ color: '#E65100' }}>Need more help?</p>
                <p className="text-xs mt-1" style={{ color: '#E65100' }}>
                  Contact us at <strong>1800-233-4567</strong> (Toll-Free) or email <strong>support@csidc.gov.in</strong>
                </p>
              </div>
            </div>
          )
        };
      case 'documentation':
        return {
          title: language === 'en' ? 'Documentation' : 'दस्तावेज़ीकरण',
          icon: <BookOpen className="w-6 h-6" />,
          content: (
            <div className="space-y-4 text-sm" style={{ color: '#1F3A5F' }}>
              <h4 className="font-bold">System Documentation</h4>
              <p>
                The CSIDC Monitoring Portal uses advanced satellite imagery (Sentinel-2) and AI-based 
                analysis to detect and report land use violations in industrial areas.
              </p>
              <h4 className="font-bold mt-4">Key Features:</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>NDVI Analysis:</strong> Normalized Difference Vegetation Index for plantation monitoring</li>
                <li><strong>NDBI Analysis:</strong> Normalized Difference Built-up Index for construction detection</li>
                <li><strong>Change Detection:</strong> Automated comparison of satellite imagery over time</li>
                <li><strong>Alert System:</strong> Real-time notifications for violations</li>
                <li><strong>Report Generation:</strong> Automated compliance reports in PDF/Excel</li>
              </ul>
              <h4 className="font-bold mt-4">User Roles:</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Admin:</strong> Full system access and configuration</li>
                <li><strong>Officer:</strong> Monitoring and violation management</li>
                <li><strong>Inspector:</strong> Field verification and reporting</li>
                <li><strong>Legal:</strong> Legal notice generation and case management</li>
              </ul>
            </div>
          )
        };
      case 'privacy':
        return {
          title: language === 'en' ? 'Privacy Policy' : 'गोपनीयता नीति',
          icon: <Lock className="w-6 h-6" />,
          content: (
            <div className="space-y-4 text-sm" style={{ color: '#1F3A5F' }}>
              <p><strong>Last Updated:</strong> February 14, 2026</p>
              <h4 className="font-bold">Data Collection</h4>
              <p>
                CSIDC collects information necessary for industrial land management including industry details, 
                allottee information, and compliance data. Satellite imagery is used for monitoring purposes only.
              </p>
              <h4 className="font-bold mt-4">Data Usage</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>Land allotment and compliance monitoring</li>
                <li>Violation detection and legal proceedings</li>
                <li>Statistical analysis for policy planning</li>
                <li>Communication regarding compliance matters</li>
              </ul>
              <h4 className="font-bold mt-4">Data Security</h4>
              <p>
                All data is stored on secure government servers with encryption. Access is restricted 
                to authorized personnel only through role-based authentication.
              </p>
              <h4 className="font-bold mt-4">Contact</h4>
              <p>For privacy concerns, contact the Data Protection Officer at dpo@csidc.gov.in</p>
            </div>
          )
        };
      case 'terms':
        return {
          title: language === 'en' ? 'Terms of Service' : 'सेवा की शर्तें',
          icon: <FileCheck className="w-6 h-6" />,
          content: (
            <div className="space-y-4 text-sm" style={{ color: '#1F3A5F' }}>
              <p><strong>Effective Date:</strong> January 1, 2024</p>
              <h4 className="font-bold">Acceptance of Terms</h4>
              <p>
                By accessing the CSIDC Monitoring Portal, you agree to comply with these terms and all 
                applicable laws and regulations.
              </p>
              <h4 className="font-bold mt-4">User Responsibilities</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>Maintain confidentiality of login credentials</li>
                <li>Report any unauthorized access immediately</li>
                <li>Use the system only for authorized purposes</li>
                <li>Ensure accuracy of submitted information</li>
              </ul>
              <h4 className="font-bold mt-4">Prohibited Activities</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>Unauthorized access or hacking attempts</li>
                <li>Submission of false or misleading information</li>
                <li>Interference with system operations</li>
                <li>Distribution of confidential data</li>
              </ul>
              <h4 className="font-bold mt-4">Liability</h4>
              <p>
                CSIDC is not liable for any indirect damages arising from system use. 
                All violation data is subject to verification.
              </p>
            </div>
          )
        };
      default:
        return null;
    }
  };

  const modalContent = getModalContent();

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#f5f7fa' }}>
      {/* Modal Overlay */}
      {activeModal && modalContent && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setActiveModal(null)}
        >
          <div 
            className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[80vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div 
              className="flex items-center justify-between p-4"
              style={{ background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)' }}
            >
              <div className="flex items-center gap-3 text-white">
                {modalContent.icon}
                <h3 className="font-bold text-lg">{modalContent.title}</h3>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-lg hover:bg-white/20 transition-colors text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {/* Modal Body */}
            <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(80vh - 80px)' }}>
              {modalContent.content}
            </div>
          </div>
        </div>
      )}

      {/* Government Tricolor Bar */}
      <div className="govt-tricolor" />
      
      {/* Government Header */}
      <header className="govt-header text-white">
        <div className="px-8 py-3">
          <div className="max-w-[1600px] mx-auto flex items-center justify-between">
            {/* Left: Government Branding */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white rounded-full p-2.5 shadow-lg">
                <img src={csidcLogo} alt="CSIDC Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <div className="font-bold text-xl mb-0.5" style={{ letterSpacing: '0.5px' }}>
                  {t.header.orgNameHindi}
                </div>
                <div className="text-sm opacity-90">
                  {t.header.orgNameEnglish}
                </div>
                <div className="text-xs opacity-75 mt-0.5">
                  {t.header.govtIndia}
                </div>
              </div>
            </div>

            {/* Right: Quick Links & Login */}
            <div className="flex items-center gap-6">
              <div className="text-right text-sm">
                <div className="opacity-75">{t.header.helpline}</div>
                <div className="font-semibold">1800-233-4567</div>
              </div>
              <button
                onClick={onLoginClick}
                className="px-8 py-3 rounded font-semibold text-sm transition-all shadow-lg"
                style={{ 
                  background: 'linear-gradient(135deg, #ff9933 0%, #d4af37 100%)',
                  color: '#003366',
                  border: '2px solid #d4af37'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, #d4af37 0%, #ff9933 100%)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 8px 16px rgba(212, 175, 55, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, #ff9933 0%, #d4af37 100%)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(212, 175, 55, 0.3)';
                }}
              >
                {t.header.login}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Bar */}
      <nav className="bg-white shadow-md" style={{ borderBottom: '3px solid #003366' }}>
        <div className="max-w-[1600px] mx-auto px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button 
                onClick={() => scrollToSection('home')} 
                className="px-6 py-4 font-semibold text-sm transition-all"
                style={{ 
                  color: '#003366',
                  borderBottom: '3px solid #003366',
                  background: '#f0f4f8'
                }}
              >
                {t.nav.home}
              </button>
              <button 
                onClick={() => scrollToSection('about')} 
                className="px-6 py-4 font-semibold text-sm transition-all hover:bg-gray-50"
                style={{ color: '#4a5568' }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#003366'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#4a5568'}
              >
                {t.nav.about}
              </button>
              <button 
                onClick={() => scrollToSection('monitoring')} 
                className="px-6 py-4 font-semibold text-sm transition-all hover:bg-gray-50"
                style={{ color: '#4a5568' }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#003366'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#4a5568'}
              >
                {t.nav.monitoring}
              </button>
              <button 
                onClick={() => scrollToSection('features')} 
                className="px-6 py-4 font-semibold text-sm transition-all hover:bg-gray-50"
                style={{ color: '#4a5568' }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#003366'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#4a5568'}
              >
                {t.nav.features}
              </button>
              <button 
                onClick={() => scrollToSection('contact')} 
                className="px-6 py-4 font-semibold text-sm transition-all hover:bg-gray-50"
                style={{ color: '#4a5568' }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#003366'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#4a5568'}
              >
                {t.nav.contact}
              </button>
            </div>
            <div className="flex items-center gap-4 text-sm" style={{ color: '#6B7C93' }}>
              <span className="font-medium">{t.nav.language}</span>
              <select 
                className="px-3 py-1.5 rounded border-2 font-medium" 
                style={{ borderColor: '#d1d9e6', color: '#003366' }}
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'en' | 'hi')}
              >
                <option value="en">English</option>
                <option value="hi">हिंदी</option>
              </select>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section - Split Layout */}
      <section id="home" style={{ background: 'linear-gradient(to bottom, #f8fafb 0%, #ffffff 100%)', borderBottom: '3px solid #003366' }}>
        <div className="max-w-[1600px] mx-auto px-8 py-20">
          <div className="max-w-4xl mx-auto text-center">
            {/* Content */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6" style={{ background: 'linear-gradient(135deg, #ff9933 0%, #d4af37 100%)', border: '2px solid #d4af37' }}>
              <Satellite className="w-4 h-4" style={{ color: '#003366' }} />
              <span className="text-sm font-bold" style={{ color: '#003366' }}>{t.hero.badge}</span>
            </div>
            
            <h1 className="text-5xl font-bold mb-6 leading-tight" style={{ color: '#003366' }}>
              {t.hero.title1}<br />{t.hero.title2}
            </h1>
            
            <p className="text-lg mb-8 leading-relaxed max-w-3xl mx-auto" style={{ color: '#4a5568' }}>
              {t.hero.description}
            </p>

            <div className="flex items-center gap-4 justify-center mb-16">
              <button
                onClick={onLoginClick}
                className="flex items-center gap-2 px-8 py-4 rounded-lg font-bold transition-all shadow-lg text-base"
                style={{ 
                  background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)',
                  color: '#FFFFFF',
                  border: '2px solid #003366'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, #001f3f 0%, #003366 100%)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 51, 102, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, #003366 0%, #001f3f 100%)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 51, 102, 0.3)';
                }}
              >
                {t.hero.dashboardBtn}
                <ChevronRight className="w-5 h-5" />
              </button>
              <button 
                onClick={() => scrollToSection('monitoring')}
                className="px-8 py-4 rounded-lg font-bold transition-all text-base"
                style={{ 
                  border: '2px solid #003366', 
                  color: '#003366', 
                  backgroundColor: 'transparent' 
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#003366';
                  e.currentTarget.style.color = '#FFFFFF';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = '#003366';
                }}
              >
                {t.hero.areasBtn}
              </button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="bg-white rounded-lg p-6 shadow-md" style={{ border: '2px solid #e3e8ef', borderLeft: '4px solid #003366' }}>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: '#003366' }}>
                    <Building2 className="w-5 h-5 text-white" />
                  </div>
                  <div className="text-sm font-bold" style={{ color: '#6B7C93' }}>{t.hero.totalPlots}</div>
                </div>
                <div className="text-4xl font-bold" style={{ color: '#003366' }}>1,247</div>
              </div>
              <div className="bg-white rounded-lg p-6 shadow-md" style={{ border: '2px solid #e3e8ef', borderLeft: '4px solid #138808' }}>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: '#138808' }}>
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                  <div className="text-sm font-bold" style={{ color: '#6B7C93' }}>{t.hero.compliance}</div>
                </div>
                <div className="text-4xl font-bold" style={{ color: '#138808' }}>89.3%</div>
              </div>
              <div className="bg-white rounded-lg p-6 shadow-md" style={{ border: '2px solid #e3e8ef', borderLeft: '4px solid #c41e3a' }}>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: '#c41e3a' }}>
                    <AlertTriangle className="w-5 h-5 text-white" />
                  </div>
                  <div className="text-sm font-bold" style={{ color: '#6B7C93' }}>{t.hero.violations}</div>
                </div>
                <div className="text-4xl font-bold" style={{ color: '#c41e3a' }}>47</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Industrial Map Section - Full Width Dominant */}
      <section id="monitoring">
        <Sentinel2LandingMap />
      </section>

      {/* Key Features - Grid Layout */}
      <section id="features" className="py-24" style={{ background: 'linear-gradient(to bottom, #ffffff 0%, #f8fafb 100%)', borderTop: '3px solid #003366' }}>
        <div className="max-w-[1600px] mx-auto px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4" style={{ background: 'linear-gradient(135deg, #ff9933 0%, #d4af37 100%)', border: '2px solid #d4af37' }}>
              <Shield className="w-4 h-4" style={{ color: '#003366' }} />
              <span className="text-sm font-bold" style={{ color: '#003366' }}>{t.features.badge}</span>
            </div>
            <h2 className="text-4xl font-bold mb-4" style={{ color: '#003366' }}>
              {t.features.title}
            </h2>
            <p className="text-lg max-w-3xl mx-auto" style={{ color: '#4a5568' }}>
              {t.features.description}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-8">
            {[
              {
                icon: Satellite,
                title: t.features.feature1Title,
                description: t.features.feature1Desc,
                color: '#003366'
              },
              {
                icon: MapPin,
                title: t.features.feature2Title,
                description: t.features.feature2Desc,
                color: '#003366'
              },
              {
                icon: Shield,
                title: t.features.feature3Title,
                description: t.features.feature3Desc,
                color: '#003366'
              },
              {
                icon: FileText,
                title: t.features.feature4Title,
                description: t.features.feature4Desc,
                color: '#003366'
              },
              {
                icon: TrendingUp,
                title: t.features.feature5Title,
                description: t.features.feature5Desc,
                color: '#003366'
              },
              {
                icon: CheckCircle,
                title: t.features.feature6Title,
                description: t.features.feature6Desc,
                color: '#003366'
              }
            ].map((feature, index) => (
              <div
                key={index}
                className="bg-white rounded-lg p-8 transition-all hover:shadow-xl"
                style={{ 
                  border: '2px solid #e3e8ef', 
                  borderTop: `4px solid ${feature.color}` 
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#003366';
                  e.currentTarget.style.transform = 'translateY(-4px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#e3e8ef';
                  e.currentTarget.style.borderTopColor = '#003366';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div className="mb-4">
                  <div 
                    className="w-14 h-14 rounded-full flex items-center justify-center mb-4" 
                    style={{ background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)' }}
                  >
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="font-bold text-lg mb-3" style={{ color: '#003366' }}>
                    {feature.title}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: '#4a5568' }}>
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="text-white" style={{ background: 'linear-gradient(to bottom, #003366 0%, #001f3f 100%)', borderTop: '4px solid #ff9933' }}>
        <div className="max-w-[1600px] mx-auto px-8 py-12">
          <div className="grid grid-cols-4 gap-12 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-white rounded-full p-2">
                  <img src={csidcLogo} alt="CSIDC Logo" className="w-full h-full object-contain" />
                </div>
                <div className="font-bold text-lg">CSIDC</div>
              </div>
              <p className="text-sm opacity-90 leading-relaxed">
                {t.header.orgNameHindi}<br/>
                {t.header.orgNameEnglish}
              </p>
            </div>
            
            <div>
              <div className="font-bold mb-4 text-base">{t.footer.quickLinks}</div>
              <ul className="space-y-2 text-sm opacity-90">
                <li><button onClick={() => setActiveModal('about')} className="hover:opacity-100 transition-opacity hover:underline text-left">{t.footer.aboutCsidc}</button></li>
                <li><button onClick={() => scrollToSection('features')} className="hover:opacity-100 transition-opacity hover:underline text-left">{t.footer.industrialAreas}</button></li>
                <li><button onClick={() => setActiveModal('policies')} className="hover:opacity-100 transition-opacity hover:underline text-left">{t.footer.policies}</button></li>
                <li><button onClick={() => setActiveModal('downloads')} className="hover:opacity-100 transition-opacity hover:underline text-left">{t.footer.downloads}</button></li>
              </ul>
            </div>
            
            <div>
              <div className="font-bold mb-4 text-base">{t.footer.support}</div>
              <ul className="space-y-2 text-sm opacity-90">
                <li><button onClick={() => setActiveModal('help')} className="hover:opacity-100 transition-opacity hover:underline text-left">{t.footer.helpCenter}</button></li>
                <li><button onClick={() => setActiveModal('documentation')} className="hover:opacity-100 transition-opacity hover:underline text-left">{t.footer.documentation}</button></li>
                <li><button onClick={() => setActiveModal('privacy')} className="hover:opacity-100 transition-opacity hover:underline text-left">{t.footer.privacy}</button></li>
                <li><button onClick={() => setActiveModal('terms')} className="hover:opacity-100 transition-opacity hover:underline text-left">{t.footer.terms}</button></li>
              </ul>
            </div>
            
            <div>
              <div className="font-bold mb-4 text-base">{t.footer.contactUs}</div>
              <div className="space-y-3 text-sm opacity-90">
                <a href="tel:18002334567" className="flex items-start gap-3 hover:opacity-100 transition-opacity group cursor-pointer">
                  <Phone className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-semibold opacity-100">{t.footer.helplineLabel}</div>
                    <div className="group-hover:underline">1800-233-4567 {t.footer.tollFree}</div>
                  </div>
                </a>
                <a href="mailto:support@csidc.gov.in" className="flex items-start gap-3 hover:opacity-100 transition-opacity group cursor-pointer">
                  <Mail className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-semibold opacity-100">{t.footer.email}</div>
                    <div className="group-hover:underline">support@csidc.gov.in</div>
                  </div>
                </a>
              </div>
            </div>
          </div>
          
          <div className="pt-8 text-sm text-center border-t" style={{ borderColor: 'rgba(255, 255, 255, 0.2)' }}>
            <p className="opacity-90">
              {t.footer.copyright}
            </p>
            <p className="text-xs mt-2 opacity-75">
              {t.footer.designed}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}