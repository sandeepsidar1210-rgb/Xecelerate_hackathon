import { Check, Palette } from 'lucide-react';
import { useState } from 'react';

interface ThemeSelectorProps {
  onClose: () => void;
  onSelectTheme: (theme: ThemeOption) => void;
}

export interface ThemeOption {
  id: string;
  name: string;
  nameHindi: string;
  description: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    accentSecondary: string;
    success: string;
    danger: string;
    warning: string;
    background: string;
    text: string;
  };
  preview: {
    header: string;
    headerGradient: string;
    border: string;
    buttonGradient: string;
  };
}

const themeOptions: ThemeOption[] = [
  {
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
  },
  {
    id: 'deep-green',
    name: 'Forest Green Authority',
    nameHindi: 'वन हरित प्राधिकरण',
    description: 'Environmental & Agriculture Department Theme - Natural and growth-oriented',
    colors: {
      primary: '#1b5e20',
      secondary: '#2e7d32',
      accent: '#ff9933',
      accentSecondary: '#fbc02d',
      success: '#388e3c',
      danger: '#c62828',
      warning: '#f57c00',
      background: '#f1f8f4',
      text: '#1a1a1a'
    },
    preview: {
      header: '#1b5e20',
      headerGradient: 'linear-gradient(to bottom, #1b5e20 0%, #0d3d10 100%)',
      border: '#ff9933',
      buttonGradient: 'linear-gradient(135deg, #ff9933 0%, #fbc02d 100%)'
    }
  },
  {
    id: 'maroon-elegance',
    name: 'Maroon Elegance',
    nameHindi: 'मैरून शालीनता',
    description: 'Cultural Heritage Theme - Traditional and dignified',
    colors: {
      primary: '#6d1b1b',
      secondary: '#8b2e2e',
      accent: '#ff9933',
      accentSecondary: '#d4af37',
      success: '#2e7d32',
      danger: '#c62828',
      warning: '#f57c00',
      background: '#faf5f5',
      text: '#1a1a1a'
    },
    preview: {
      header: '#6d1b1b',
      headerGradient: 'linear-gradient(to bottom, #6d1b1b 0%, #4d1313 100%)',
      border: '#ff9933',
      buttonGradient: 'linear-gradient(135deg, #ff9933 0%, #d4af37 100%)'
    }
  },
  {
    id: 'royal-purple',
    name: 'Royal Purple',
    nameHindi: 'शाही बैंगनी',
    description: 'Administrative Excellence Theme - Royal and prestigious',
    colors: {
      primary: '#4a148c',
      secondary: '#6a1b9a',
      accent: '#ff9933',
      accentSecondary: '#ffd54f',
      success: '#388e3c',
      danger: '#c62828',
      warning: '#f57c00',
      background: '#f8f5fc',
      text: '#1a1a1a'
    },
    preview: {
      header: '#4a148c',
      headerGradient: 'linear-gradient(to bottom, #4a148c 0%, #311b92 100%)',
      border: '#ff9933',
      buttonGradient: 'linear-gradient(135deg, #ff9933 0%, #ffd54f 100%)'
    }
  },
  {
    id: 'steel-blue',
    name: 'Steel Blue Modern',
    nameHindi: 'आधुनिक स्टील ब्लू',
    description: 'Industrial Development Theme - Modern and progressive',
    colors: {
      primary: '#1a4d6d',
      secondary: '#2c5f7d',
      accent: '#ff9933',
      accentSecondary: '#00acc1',
      success: '#00897b',
      danger: '#d32f2f',
      warning: '#ffa726',
      background: '#f4f7f9',
      text: '#1a1a1a'
    },
    preview: {
      header: '#1a4d6d',
      headerGradient: 'linear-gradient(to bottom, #1a4d6d 0%, #0d2939 100%)',
      border: '#ff9933',
      buttonGradient: 'linear-gradient(135deg, #ff9933 0%, #00acc1 100%)'
    }
  },
  {
    id: 'earth-brown',
    name: 'Earth Brown Heritage',
    nameHindi: 'पृथ्वी भूरा विरासत',
    description: 'Land & Revenue Department Theme - Grounded and stable',
    colors: {
      primary: '#3e2723',
      secondary: '#5d4037',
      accent: '#ff9933',
      accentSecondary: '#d4af37',
      success: '#689f38',
      danger: '#c62828',
      warning: '#f57c00',
      background: '#faf8f5',
      text: '#1a1a1a'
    },
    preview: {
      header: '#3e2723',
      headerGradient: 'linear-gradient(to bottom, #3e2723 0%, #1b0f0d 100%)',
      border: '#ff9933',
      buttonGradient: 'linear-gradient(135deg, #ff9933 0%, #d4af37 100%)'
    }
  },
  {
    id: 'teal-professional',
    name: 'Professional Teal',
    nameHindi: 'पेशेवर टील',
    description: 'Health & Welfare Theme - Trustworthy and caring',
    colors: {
      primary: '#004d40',
      secondary: '#00695c',
      accent: '#ff9933',
      accentSecondary: '#26c6da',
      success: '#43a047',
      danger: '#e53935',
      warning: '#fb8c00',
      background: '#f0f8f7',
      text: '#1a1a1a'
    },
    preview: {
      header: '#004d40',
      headerGradient: 'linear-gradient(to bottom, #004d40 0%, #002620 100%)',
      border: '#ff9933',
      buttonGradient: 'linear-gradient(135deg, #ff9933 0%, #26c6da 100%)'
    }
  },
  {
    id: 'charcoal-elite',
    name: 'Charcoal Elite',
    nameHindi: 'चारकोल अभिजात',
    description: 'Premium Government Portal - Sophisticated and powerful',
    colors: {
      primary: '#212121',
      secondary: '#424242',
      accent: '#ff9933',
      accentSecondary: '#d4af37',
      success: '#66bb6a',
      danger: '#ef5350',
      warning: '#ffa726',
      background: '#fafafa',
      text: '#1a1a1a'
    },
    preview: {
      header: '#212121',
      headerGradient: 'linear-gradient(to bottom, #212121 0%, #000000 100%)',
      border: '#ff9933',
      buttonGradient: 'linear-gradient(135deg, #ff9933 0%, #d4af37 100%)'
    }
  }
];

export default function ThemeSelector({ onClose, onSelectTheme }: ThemeSelectorProps) {
  const [selectedTheme, setSelectedTheme] = useState<string>('navy-blue');

  const handleSelectTheme = (theme: ThemeOption) => {
    setSelectedTheme(theme.id);
    onSelectTheme(theme);
    // Auto close after 1 second
    setTimeout(() => {
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div 
        className="relative bg-white rounded-lg shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden"
        style={{ border: '3px solid #003366' }}
      >
        {/* Tricolor */}
        <div className="govt-tricolor" />
        
        {/* Header */}
        <div className="px-8 py-6" style={{ background: 'linear-gradient(to bottom, #ffffff 0%, #f8fafb 100%)', borderBottom: '2px solid #e3e8ef' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-white" style={{ background: 'linear-gradient(135deg, #003366 0%, #1e5a8e 100%)' }}>
                <Palette className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold" style={{ color: '#003366' }}>
                  थीम चयन | Theme Selection
                </h2>
                <p className="text-sm" style={{ color: '#6B7C93' }}>
                  Choose a theme that best represents your department's identity
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded font-semibold text-sm transition-all"
              style={{ background: '#f0f4f8', color: '#003366' }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#e3e8ef'}
              onMouseLeave={(e) => e.currentTarget.style.background = '#f0f4f8'}
            >
              Close
            </button>
          </div>
        </div>

        {/* Theme Grid */}
        <div className="p-8 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 180px)' }}>
          <div className="grid grid-cols-2 gap-6">
            {themeOptions.map((theme) => (
              <div
                key={theme.id}
                onClick={() => handleSelectTheme(theme)}
                className="cursor-pointer transition-all group"
              >
                <div 
                  className="border-3 rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all"
                  style={{ 
                    borderColor: selectedTheme === theme.id ? theme.colors.primary : '#d1d9e6',
                    borderWidth: selectedTheme === theme.id ? '3px' : '2px'
                  }}
                >
                  {/* Theme Preview */}
                  <div className="relative">
                    {/* Tricolor Bar */}
                    <div className="govt-tricolor" />
                    
                    {/* Header Preview */}
                    <div 
                      className="p-4"
                      style={{ background: theme.preview.headerGradient }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-xs font-bold" style={{ color: theme.colors.primary }}>
                          LOGO
                        </div>
                        <div>
                          <div className="text-white font-bold text-sm">
                            छत्तीसगढ़ राज्य औद्योगिक विकास निगम
                          </div>
                          <div className="text-white text-xs opacity-90">
                            CSIDC - {theme.name}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Navigation Preview */}
                    <div className="bg-white border-b-2" style={{ borderColor: theme.colors.primary }}>
                      <div className="flex items-center gap-1 px-4 py-2">
                        <div 
                          className="px-3 py-1.5 text-xs font-semibold rounded-t"
                          style={{ 
                            background: '#f0f4f8',
                            color: theme.colors.primary,
                            borderBottom: `2px solid ${theme.colors.primary}`
                          }}
                        >
                          DASHBOARD
                        </div>
                        <div className="px-3 py-1.5 text-xs font-semibold" style={{ color: '#6B7C93' }}>
                          VIOLATIONS
                        </div>
                        <div className="px-3 py-1.5 text-xs font-semibold" style={{ color: '#6B7C93' }}>
                          REPORTS
                        </div>
                      </div>
                    </div>

                    {/* Content Preview */}
                    <div className="p-4" style={{ background: theme.colors.background }}>
                      <div className="grid grid-cols-3 gap-2 mb-3">
                        <div className="p-2 bg-white rounded border" style={{ borderColor: '#e3e8ef' }}>
                          <div className="text-xs font-semibold mb-1" style={{ color: theme.colors.primary }}>Total Plots</div>
                          <div className="text-lg font-bold" style={{ color: theme.colors.primary }}>1,247</div>
                        </div>
                        <div className="p-2 bg-white rounded border" style={{ borderColor: '#e3e8ef' }}>
                          <div className="text-xs font-semibold mb-1" style={{ color: theme.colors.success }}>Compliant</div>
                          <div className="text-lg font-bold" style={{ color: theme.colors.success }}>89%</div>
                        </div>
                        <div className="p-2 bg-white rounded border" style={{ borderColor: '#e3e8ef' }}>
                          <div className="text-xs font-semibold mb-1" style={{ color: theme.colors.danger }}>Violations</div>
                          <div className="text-lg font-bold" style={{ color: theme.colors.danger }}>47</div>
                        </div>
                      </div>

                      <button
                        className="w-full py-2 rounded text-xs font-semibold text-white"
                        style={{ background: theme.preview.buttonGradient }}
                      >
                        Access Dashboard
                      </button>
                    </div>

                    {/* Selected Indicator */}
                    {selectedTheme === theme.id && (
                      <div 
                        className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-lg"
                        style={{ background: theme.colors.success }}
                      >
                        <Check className="w-5 h-5 text-white" />
                      </div>
                    )}
                  </div>

                  {/* Theme Info */}
                  <div className="p-4 bg-white" style={{ borderTop: '2px solid #e3e8ef' }}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-bold text-sm mb-0.5" style={{ color: theme.colors.primary }}>
                          {theme.name}
                        </h3>
                        <p className="text-xs" style={{ color: '#6B7C93' }}>
                          {theme.nameHindi}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed mb-3" style={{ color: '#4a5568' }}>
                      {theme.description}
                    </p>

                    {/* Color Palette */}
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-full border-2 border-white shadow-sm" style={{ background: theme.colors.primary }} title="Primary" />
                      <div className="w-5 h-5 rounded-full border-2 border-white shadow-sm" style={{ background: theme.colors.accent }} title="Accent" />
                      <div className="w-5 h-5 rounded-full border-2 border-white shadow-sm" style={{ background: theme.colors.success }} title="Success" />
                      <div className="w-5 h-5 rounded-full border-2 border-white shadow-sm" style={{ background: theme.colors.danger }} title="Danger" />
                      <div className="w-5 h-5 rounded-full border-2 border-white shadow-sm" style={{ background: theme.colors.warning }} title="Warning" />
                      <span className="text-xs ml-2" style={{ color: '#6B7C93' }}>Color Palette</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-4" style={{ background: '#f8fafb', borderTop: '2px solid #e3e8ef' }}>
          <p className="text-xs text-center" style={{ color: '#6B7C93' }}>
            💡 Tip: Choose a theme that aligns with your department's visual identity and enhances user experience
          </p>
        </div>
      </div>
    </div>
  );
}
