import { useState } from 'react';
import { Palette, ArrowLeft } from 'lucide-react';
import ThemeSelector, { ThemeOption } from './ThemeSelector';
import csidcLogo from 'figma:asset/ffa8c1ead3f4fef010b0bf27deab0aa98c2711aa.png';

interface ThemeDemoProps {
  onBack: () => void;
}

export default function ThemeDemo({ onBack }: ThemeDemoProps) {
  const [showThemeSelector, setShowThemeSelector] = useState(true);
  const [currentTheme, setCurrentTheme] = useState<ThemeOption>({
    id: 'navy-blue',
    name: 'Official Navy Blue',
    nameHindi: 'आधिकारिक नेवी ब्लू',
    description: 'Traditional Indian Government Portal Theme - Professional and authoritative',
    colors: {
      primary: '#003366',
      secondary: '#1e5a8e',
      accent: '#ff9933',
      accentSecondary: '#d4af37',
      success: '#138808',
      danger: '#c41e3a',
      warning: '#f9a825',
      background: '#f5f7fa',
      text: '#1a1a1a'
    },
    preview: {
      header: '#003366',
      headerGradient: 'linear-gradient(to bottom, #003366 0%, #001f3f 100%)',
      border: '#ff9933',
      buttonGradient: 'linear-gradient(135deg, #ff9933 0%, #d4af37 100%)'
    }
  });

  const handleThemeSelect = (theme: ThemeOption) => {
    setCurrentTheme(theme);
  };

  return (
    <div className="min-h-screen" style={{ background: currentTheme.colors.background }}>
      {/* Theme Selector Modal */}
      {showThemeSelector && (
        <ThemeSelector
          onClose={() => setShowThemeSelector(false)}
          onSelectTheme={handleThemeSelect}
        />
      )}

      {/* Government Tricolor Bar */}
      <div className="govt-tricolor" />
      
      {/* Government Header */}
      <div className="text-white" style={{ background: currentTheme.preview.headerGradient }}>
        <div className="px-8 py-4">
          <div className="max-w-[1600px] mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white rounded-full p-2.5 shadow-lg">
                <img src={csidcLogo} alt="CSIDC Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <div className="font-bold text-xl mb-0.5" style={{ letterSpacing: '0.5px' }}>
                  छत्तीसगढ़ राज्य औद्योगिक विकास निगम
                </div>
                <div className="text-sm opacity-90">
                  Chhattisgarh State Industrial Development Corporation
                </div>
                <div className="text-xs opacity-75 mt-0.5">
                  Theme Preview: {currentTheme.name} ({currentTheme.nameHindi})
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowThemeSelector(true)}
                className="px-6 py-3 rounded-lg font-semibold text-sm transition-all shadow-lg flex items-center gap-2"
                style={{ 
                  background: currentTheme.preview.buttonGradient,
                  color: currentTheme.colors.primary,
                  border: `2px solid ${currentTheme.colors.accentSecondary}`
                }}
              >
                <Palette className="w-4 h-4" />
                Change Theme
              </button>
              
              <button
                onClick={onBack}
                className="px-6 py-3 rounded-lg font-semibold text-sm transition-all bg-white/10 hover:bg-white/20 flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Portal
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Bar */}
      <nav className="bg-white shadow-md" style={{ borderBottom: `3px solid ${currentTheme.colors.primary}` }}>
        <div className="max-w-[1600px] mx-auto px-8">
          <div className="flex items-center gap-2">
            <button 
              className="px-6 py-4 font-semibold text-sm transition-all"
              style={{ 
                color: currentTheme.colors.primary,
                borderBottom: `3px solid ${currentTheme.colors.primary}`,
                background: '#f0f4f8'
              }}
            >
              DASHBOARD
            </button>
            <button 
              className="px-6 py-4 font-semibold text-sm transition-all hover:bg-gray-50"
              style={{ color: '#4a5568' }}
            >
              INDUSTRIAL AREAS
            </button>
            <button 
              className="px-6 py-4 font-semibold text-sm transition-all hover:bg-gray-50 relative"
              style={{ color: '#4a5568' }}
            >
              VIOLATIONS
              <span 
                className="ml-2 text-white text-xs px-2 py-0.5 rounded-sm font-bold" 
                style={{ background: currentTheme.colors.danger }}
              >
                47
              </span>
            </button>
            <button 
              className="px-6 py-4 font-semibold text-sm transition-all hover:bg-gray-50"
              style={{ color: '#4a5568' }}
            >
              REPORTS
            </button>
            <button 
              className="px-6 py-4 font-semibold text-sm transition-all hover:bg-gray-50"
              style={{ color: '#4a5568' }}
            >
              SETTINGS
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-[1600px] mx-auto px-8 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" style={{ color: currentTheme.colors.primary }}>
            Dashboard Overview - Theme Preview
          </h1>
          <p className="text-sm" style={{ color: '#64748b' }}>
            Real-time satellite monitoring and compliance tracking system
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          {/* Card 1 */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden" style={{ border: `2px solid #e3e8ef` }}>
            <div 
              className="p-4 border-b-4"
              style={{ borderBottomColor: currentTheme.colors.primary }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold" style={{ color: '#6B7C93' }}>
                  Total Industrial Plots
                </div>
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white"
                  style={{ background: currentTheme.colors.primary }}
                >
                  <span className="text-xs font-bold">TP</span>
                </div>
              </div>
              <div className="text-3xl font-bold mb-1" style={{ color: currentTheme.colors.primary }}>
                1,247
              </div>
              <div className="text-xs" style={{ color: currentTheme.colors.success }}>
                ↑ 12% from last month
              </div>
            </div>
            <div className="px-4 py-2 text-xs text-center" style={{ background: '#f8fafb', color: '#6B7C93' }}>
              Across 6 industrial zones
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden" style={{ border: `2px solid #e3e8ef` }}>
            <div 
              className="p-4 border-b-4"
              style={{ borderBottomColor: currentTheme.colors.success }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold" style={{ color: '#6B7C93' }}>
                  Compliance Rate
                </div>
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white"
                  style={{ background: currentTheme.colors.success }}
                >
                  <span className="text-xs font-bold">CR</span>
                </div>
              </div>
              <div className="text-3xl font-bold mb-1" style={{ color: currentTheme.colors.success }}>
                89.3%
              </div>
              <div className="text-xs" style={{ color: currentTheme.colors.success }}>
                ↑ 2.1% improvement
              </div>
            </div>
            <div className="px-4 py-2 text-xs text-center" style={{ background: '#f8fafb', color: '#6B7C93' }}>
              1,113 compliant plots
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden" style={{ border: `2px solid #e3e8ef` }}>
            <div 
              className="p-4 border-b-4"
              style={{ borderBottomColor: currentTheme.colors.danger }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold" style={{ color: '#6B7C93' }}>
                  Active Violations
                </div>
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white"
                  style={{ background: currentTheme.colors.danger }}
                >
                  <span className="text-xs font-bold">AV</span>
                </div>
              </div>
              <div className="text-3xl font-bold mb-1" style={{ color: currentTheme.colors.danger }}>
                47
              </div>
              <div className="text-xs" style={{ color: currentTheme.colors.danger }}>
                ↓ 5 resolved this week
              </div>
            </div>
            <div className="px-4 py-2 text-xs text-center" style={{ background: '#f8fafb', color: '#6B7C93' }}>
              28 high priority cases
            </div>
          </div>

          {/* Card 4 */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden" style={{ border: `2px solid #e3e8ef` }}>
            <div 
              className="p-4 border-b-4"
              style={{ borderBottomColor: currentTheme.colors.warning }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold" style={{ color: '#6B7C93' }}>
                  Pending Reviews
                </div>
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white"
                  style={{ background: currentTheme.colors.warning }}
                >
                  <span className="text-xs font-bold">PR</span>
                </div>
              </div>
              <div className="text-3xl font-bold mb-1" style={{ color: currentTheme.colors.warning }}>
                23
              </div>
              <div className="text-xs" style={{ color: '#6B7C93' }}>
                Requires attention
              </div>
            </div>
            <div className="px-4 py-2 text-xs text-center" style={{ background: '#f8fafb', color: '#6B7C93' }}>
              15 due within 48 hours
            </div>
          </div>
        </div>

        {/* Theme Information Banner */}
        <div 
          className="rounded-lg p-6 mb-8"
          style={{ 
            background: `linear-gradient(135deg, ${currentTheme.colors.primary}15 0%, ${currentTheme.colors.accent}15 100%)`,
            border: `2px solid ${currentTheme.colors.primary}30`
          }}
        >
          <div className="flex items-start gap-4">
            <div 
              className="w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0 text-white"
              style={{ background: currentTheme.preview.headerGradient }}
            >
              <Palette className="w-8 h-8" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold mb-2" style={{ color: currentTheme.colors.primary }}>
                {currentTheme.name} ({currentTheme.nameHindi})
              </h3>
              <p className="mb-4" style={{ color: '#4a5568' }}>
                {currentTheme.description}
              </p>
              
              {/* Color Swatches */}
              <div className="flex items-center gap-4">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded shadow-md" style={{ background: currentTheme.colors.primary }} />
                    <span className="text-sm font-medium" style={{ color: '#6B7C93' }}>Primary</span>
                  </div>
                  <code className="text-xs" style={{ color: '#4a5568' }}>{currentTheme.colors.primary}</code>
                </div>
                
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded shadow-md" style={{ background: currentTheme.colors.accent }} />
                    <span className="text-sm font-medium" style={{ color: '#6B7C93' }}>Accent</span>
                  </div>
                  <code className="text-xs" style={{ color: '#4a5568' }}>{currentTheme.colors.accent}</code>
                </div>
                
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded shadow-md" style={{ background: currentTheme.colors.success }} />
                    <span className="text-sm font-medium" style={{ color: '#6B7C93' }}>Success</span>
                  </div>
                  <code className="text-xs" style={{ color: '#4a5568' }}>{currentTheme.colors.success}</code>
                </div>
                
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded shadow-md" style={{ background: currentTheme.colors.danger }} />
                    <span className="text-sm font-medium" style={{ color: '#6B7C93' }}>Danger</span>
                  </div>
                  <code className="text-xs" style={{ color: '#4a5568' }}>{currentTheme.colors.danger}</code>
                </div>
                
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded shadow-md" style={{ background: currentTheme.colors.warning }} />
                    <span className="text-sm font-medium" style={{ color: '#6B7C93' }}>Warning</span>
                  </div>
                  <code className="text-xs" style={{ color: '#4a5568' }}>{currentTheme.colors.warning}</code>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sample Table */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden" style={{ border: `2px solid #e3e8ef` }}>
          <div 
            className="px-6 py-4 flex items-center justify-between"
            style={{ background: currentTheme.preview.headerGradient }}
          >
            <h3 className="text-lg font-bold text-white">
              Recent Violations - Theme Preview
            </h3>
            <button 
              className="px-4 py-2 rounded font-semibold text-sm"
              style={{ background: 'rgba(255, 255, 255, 0.2)', color: 'white' }}
            >
              View All
            </button>
          </div>
          
          <table className="w-full">
            <thead style={{ background: '#f0f4f8', borderBottom: `3px solid ${currentTheme.colors.primary}` }}>
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase" style={{ color: currentTheme.colors.primary }}>Plot ID</th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase" style={{ color: currentTheme.colors.primary }}>Location</th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase" style={{ color: currentTheme.colors.primary }}>Violation Type</th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase" style={{ color: currentTheme.colors.primary }}>Severity</th>
                <th className="px-6 py-4 text-left text-xs font-bold uppercase" style={{ color: currentTheme.colors.primary }}>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b hover:bg-gray-50" style={{ borderColor: '#e3e8ef' }}>
                <td className="px-6 py-4 font-mono text-sm" style={{ color: currentTheme.colors.primary }}>RPR-2024-0156</td>
                <td className="px-6 py-4 text-sm">Raipur Industrial Area - Zone A</td>
                <td className="px-6 py-4 text-sm">Unauthorized Extension</td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 rounded-full text-xs font-bold text-white" style={{ background: currentTheme.colors.danger }}>
                    HIGH
                  </span>
                </td>
                <td className="px-6 py-4 text-sm font-medium" style={{ color: currentTheme.colors.warning }}>Pending Review</td>
              </tr>
              <tr className="border-b hover:bg-gray-50" style={{ borderColor: '#e3e8ef' }}>
                <td className="px-6 py-4 font-mono text-sm" style={{ color: currentTheme.colors.primary }}>BHL-2024-0089</td>
                <td className="px-6 py-4 text-sm">Bhilai Steel City - Sector 7</td>
                <td className="px-6 py-4 text-sm">Boundary Violation</td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 rounded-full text-xs font-bold text-white" style={{ background: currentTheme.colors.warning }}>
                    MEDIUM
                  </span>
                </td>
                <td className="px-6 py-4 text-sm font-medium" style={{ color: currentTheme.colors.success }}>Under Investigation</td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="px-6 py-4 font-mono text-sm" style={{ color: currentTheme.colors.primary }}>KRB-2024-0234</td>
                <td className="px-6 py-4 text-sm">Korba Industrial Complex</td>
                <td className="px-6 py-4 text-sm">Environmental Compliance</td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 rounded-full text-xs font-bold" style={{ background: `${currentTheme.colors.primary}20`, color: currentTheme.colors.primary }}>
                    LOW
                  </span>
                </td>
                <td className="px-6 py-4 text-sm font-medium" style={{ color: currentTheme.colors.success }}>Resolved</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer */}
      <div 
        className="mt-16 py-8 text-white"
        style={{ background: currentTheme.preview.headerGradient }}
      >
        <div className="max-w-[1600px] mx-auto px-8 text-center">
          <p className="text-sm opacity-90">
            © 2025 Chhattisgarh State Industrial Development Corporation | All Rights Reserved
          </p>
          <p className="text-xs opacity-75 mt-2">
            Current Theme: {currentTheme.name} - Click "Change Theme" to explore other options
          </p>
        </div>
      </div>
    </div>
  );
}
