import { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ZoomIn, ZoomOut, Maximize2, Calendar, AlertTriangle, CheckCircle, Bell, Send, Building2, Shield, Clock, CheckCheck, Loader2, Leaf, Trees } from 'lucide-react';
import { compareImagery } from '../api/imagery';
import { sendEncroachmentAlert, sendVegetationAlert, type AlertResponse, type VegetationAlertResponse } from '../api/actions';

const SATELLITE_TILE_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const SATELLITE_ATTRIBUTION = 'Imagery &copy; Esri';

/** Return { latest: 'YYYY-MM-DD', oneMonthAgo: 'YYYY-MM-DD' } based on today */
function getComparisonDates() {
  const now = new Date();
  const latest = now.toISOString().slice(0, 10);
  const prev = new Date(now);
  prev.setMonth(prev.getMonth() - 1);
  const oneMonthAgo = prev.toISOString().slice(0, 10);
  return { latest, oneMonthAgo };
}

interface PlotImageComparisonProps {
  plotId: string;
  previousDate?: string;
  currentDate?: string;
  showDifferences?: boolean;
  coordinates?: { lat: number; lon: number };
  approvedArea?: number;
  detectedArea?: number;
  violationType?: string;
  severity?: 'high' | 'medium' | 'low' | 'none';
}

export default function PlotImageComparison({
  plotId,
  previousDate: previousDateProp,
  currentDate: currentDateProp,
  showDifferences = true,
  coordinates = { lat: 21.2514, lon: 81.6296 },
  approvedArea = 5000,
  detectedArea = 6200,
  violationType = 'Unauthorized Extension',
  severity = 'high'
}: PlotImageComparisonProps) {
  // Dynamic date calculation: latest = today, previous = 1 month ago
  const { latest, oneMonthAgo } = useMemo(() => getComparisonDates(), []);
  const previousDate = previousDateProp ?? oneMonthAgo;
  const currentDate = currentDateProp ?? latest;

  const baseBeforeImage = '/truecolor-chhattisgarh.png';
  const plotImageById: Record<string, string> = {
    'NRPL-001': 'http://localhost:8080/api/imagery/assets/NRPL-001/visual_before.png',
    'NRPL-002': 'http://localhost:8080/api/imagery/assets/NRPL-002/visual_before.png',
    'NRPL-003': 'http://localhost:8080/api/imagery/assets/NRPL-003/visual_before.png',
    'NRPL-004': 'http://localhost:8080/api/imagery/assets/NRPL-004/visual_before.png',
    'NRPL-005': 'http://localhost:8080/api/imagery/assets/NRPL-005/visual_before.png',
    'NRPL-006': 'http://localhost:8080/api/imagery/assets/NRPL-006/visual_before.png',
    'NRPL-007': 'http://localhost:8080/api/imagery/assets/NRPL-007/visual_before.png',
    'NRPL-008': 'http://localhost:8080/api/imagery/assets/NRPL-008/visual_before.png',
    'NRPL-009': 'http://localhost:8080/api/imagery/assets/NRPL-009/visual_before.png',
    'NRPL-010': 'http://localhost:8080/api/imagery/assets/NRPL-010/visual_before.png'
  };
  const plotImageAfterById: Record<string, string> = {
    'NRPL-001': 'http://localhost:8080/api/imagery/assets/NRPL-001/visual_after.png',
    'NRPL-002': 'http://localhost:8080/api/imagery/assets/NRPL-002/visual_after.png',
    'NRPL-003': 'http://localhost:8080/api/imagery/assets/NRPL-003/visual_after.png',
    'NRPL-004': 'http://localhost:8080/api/imagery/assets/NRPL-004/visual_after.png',
    'NRPL-005': 'http://localhost:8080/api/imagery/assets/NRPL-005/visual_after.png',
    'NRPL-006': 'http://localhost:8080/api/imagery/assets/NRPL-006/visual_after.png',
    'NRPL-007': 'http://localhost:8080/api/imagery/assets/NRPL-007/visual_after.png',
    'NRPL-008': 'http://localhost:8080/api/imagery/assets/NRPL-008/visual_after.png',
    'NRPL-009': 'http://localhost:8080/api/imagery/assets/NRPL-009/visual_after.png',
    'NRPL-010': 'http://localhost:8080/api/imagery/assets/NRPL-010/visual_after.png'
  };
  const buildIndustryImageUrl = (fileName?: string) => fileName || baseBeforeImage;
  const fallbackBeforeImage = buildIndustryImageUrl(plotImageById[plotId]);
  const fallbackAfterImage = buildIndustryImageUrl(plotImageAfterById[plotId]);

  const mockPlotId = 'NRPL-001';
  const mockPrevImageUrl = '/truecolor-chhattisgarh.png';
  const mockCurrImageUrl = '/falsecolor-chhattisgarh.png';
  const mockChangeRect = { x: 60, y: 28, width: 26, height: 20 };

  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [viewMode, setViewMode] = useState<'slider' | 'side-by-side'>('side-by-side');
  const [zoom, setZoom] = useState(1);
  const [previousImage, setPreviousImage] = useState<string | undefined>(undefined);
  const [currentImage, setCurrentImage] = useState<string | undefined>(undefined);
  const [ndviBefore, setNdviBefore] = useState<string | undefined>(undefined);
  const [ndviAfter, setNdviAfter] = useState<string | undefined>(undefined);
  const [changeMask, setChangeMask] = useState<string | undefined>(undefined);
  const [metrics, setMetrics] = useState<{ vegetationLossPercent?: number; builtUpIncreasePercent?: number; changeAreaApproxSqKm?: number } | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [alertSending, setAlertSending] = useState(false);
  const [alertSent, setAlertSent] = useState(false);
  const [alertResponse, setAlertResponse] = useState<AlertResponse | null>(null);
  const [alertError, setAlertError] = useState<string | null>(null);
  
  // Vegetation alert states
  const [vegAlertSending, setVegAlertSending] = useState(false);
  const [vegAlertSent, setVegAlertSent] = useState(false);
  const [vegAlertResponse, setVegAlertResponse] = useState<VegetationAlertResponse | null>(null);
  const [vegAlertError, setVegAlertError] = useState<string | null>(null);

  // Leaflet map refs for side-by-side panels
  const prevMapContainerRef = useRef<HTMLDivElement | null>(null);
  const currMapContainerRef = useRef<HTMLDivElement | null>(null);
  const prevMapInstanceRef = useRef<L.Map | null>(null);
  const currMapInstanceRef = useRef<L.Map | null>(null);
  // Leaflet map refs for slider view
  const sliderMapContainerRef = useRef<HTMLDivElement | null>(null);
  const sliderMapInstanceRef = useRef<L.Map | null>(null);

  // Helper: create a non-interactive satellite Leaflet map in a container
  const createSatelliteMap = useCallback((container: HTMLDivElement, lat: number, lon: number): L.Map => {
    const map = L.map(container, {
      center: [lat, lon],
      zoom: 17,
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
      touchZoom: false,
    });
    L.tileLayer(SATELLITE_TILE_URL, { maxZoom: 19, attribution: SATELLITE_ATTRIBUTION }).addTo(map);
    return map;
  }, []);

  // Initialize / destroy side-by-side maps
  useEffect(() => {
    if (viewMode !== 'side-by-side') return;
    // small timeout lets the DOM settle after React render
    const timer = setTimeout(() => {
      if (prevMapContainerRef.current && !prevMapInstanceRef.current) {
        prevMapInstanceRef.current = createSatelliteMap(prevMapContainerRef.current, coordinates.lat, coordinates.lon);
      }
      if (currMapContainerRef.current && !currMapInstanceRef.current) {
        currMapInstanceRef.current = createSatelliteMap(currMapContainerRef.current, coordinates.lat, coordinates.lon);
      }
    }, 50);
    return () => {
      clearTimeout(timer);
      prevMapInstanceRef.current?.remove();
      prevMapInstanceRef.current = null;
      currMapInstanceRef.current?.remove();
      currMapInstanceRef.current = null;
    };
  }, [viewMode, coordinates.lat, coordinates.lon, createSatelliteMap]);

  // Initialize / destroy slider map
  useEffect(() => {
    if (viewMode !== 'slider') return;
    const timer = setTimeout(() => {
      if (sliderMapContainerRef.current && !sliderMapInstanceRef.current) {
        sliderMapInstanceRef.current = createSatelliteMap(sliderMapContainerRef.current, coordinates.lat, coordinates.lon);
      }
    }, 50);
    return () => {
      clearTimeout(timer);
      sliderMapInstanceRef.current?.remove();
      sliderMapInstanceRef.current = null;
    };
  }, [viewMode, coordinates.lat, coordinates.lon, createSatelliteMap]);

  // Auto-send alert when violation is detected (only once per plot)
  const handleSendAlert = async () => {
    if (alertSending || alertSent) return;
    
    setAlertSending(true);
    setAlertError(null);
    
    try {
      const response = await sendEncroachmentAlert({
        industryId: plotId,
        violationType,
        deviation,
        deviationPercent,
        severity,
        coordinates,
        detectionDate: currentDate
      });
      
      setAlertResponse(response);
      setAlertSent(true);
    } catch (err: any) {
      setAlertError(err.message || 'Failed to send alert');
    } finally {
      setAlertSending(false);
    }
  };

  // Vegetation alert handler - triggers when vegetation is less than 10%
  const handleSendVegetationAlert = async () => {
    if (vegAlertSending || vegAlertSent) return;
    
    setVegAlertSending(true);
    setVegAlertError(null);
    
    try {
      const currentVegetation = displayMetrics?.vegetationLossPercent 
        ? 100 - displayMetrics.vegetationLossPercent 
        : 0;
      
      const response = await sendVegetationAlert({
        industryId: plotId,
        industryName: plotId,
        vegetationPercent: currentVegetation,
        vegetationLossPercent: displayMetrics?.vegetationLossPercent,
        coordinates,
        detectionDate: currentDate
      });
      
      setVegAlertResponse(response);
      setVegAlertSent(true);
    } catch (err: any) {
      setVegAlertError(err.message || 'Failed to send vegetation alert');
    } finally {
      setVegAlertSending(false);
    }
  };

  const displayPreviousImage = previousImage || fallbackBeforeImage;
  const displayCurrentImage = currentImage || fallbackAfterImage;
  const useMockSideBySide = plotId === mockPlotId && viewMode === 'side-by-side';
  const sideBySidePreviousImage = useMockSideBySide ? mockPrevImageUrl : displayPreviousImage;
  const sideBySideCurrentImage = useMockSideBySide ? mockCurrImageUrl : displayCurrentImage;

  const deviation = Math.max(0, detectedArea - approvedArea);
  const deviationRatio = approvedArea > 0 ? deviation / approvedArea : 0;
  const deviationPercent = approvedArea > 0 ? (deviation / approvedArea) * 100 : 0;
  const hasDeviation = deviation > 0;
  const severityLabel = severity === 'high' ? 'High' : severity === 'medium' ? 'Medium' : severity === 'low' ? 'Low' : 'None';

  const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
  const approvedRect = { x: 20, y: 22, width: 60, height: 56 };
  // Use sqrt for accurate area-to-linear scaling: area = side²
  // If detectedArea/approvedArea = 1.094 (9.4% increase), linear scale = sqrt(1.094) ≈ 1.046 (4.6%)
  const areaRatio = approvedArea > 0 ? detectedArea / approvedArea : 1;
  const scale = clamp(Math.sqrt(areaRatio), 1, 1.3);
  const detectedWidth = approvedRect.width * scale;
  const detectedHeight = approvedRect.height * scale;
  const detectedX = clamp(approvedRect.x - (detectedWidth - approvedRect.width) / 2, 0, 100 - detectedWidth);
  const detectedY = clamp(approvedRect.y - (detectedHeight - approvedRect.height) / 2, 0, 100 - detectedHeight);
  const approvedRight = approvedRect.x + approvedRect.width;
  const approvedBottom = approvedRect.y + approvedRect.height;
  const detectedRight = detectedX + detectedWidth;
  const detectedBottom = detectedY + detectedHeight;
  const rightExtension = Math.max(0, detectedRight - approvedRight);
  const leftExtension = Math.max(0, approvedRect.x - detectedX);
  const topExtension = Math.max(0, approvedRect.y - detectedY);
  const bottomExtension = Math.max(0, detectedBottom - approvedBottom);
  const displayMetrics = useMockSideBySide
    ? { vegetationLossPercent: 12.4, builtUpIncreasePercent: 4.3, changeAreaApproxSqKm: deviation > 0 ? deviation / 1_000_000 : undefined }
    : metrics;

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const result = await compareImagery(coordinates, previousDate, currentDate, plotId);
        if (!active) return;
        setPreviousImage(result.before.visualUrl);
        setCurrentImage(result.after.visualUrl);
        setNdviBefore(result.ndviBefore);
        setNdviAfter(result.ndviAfter);
        setChangeMask(result.changeMask);
        setMetrics(result.metrics);
      } catch (e: any) {
        if (!active) return;
        setError(e.message || 'Failed to load imagery');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [plotId, previousDate, currentDate, coordinates.lat, coordinates.lon]);

  const handleMouseDown = () => {
    setIsDragging(true);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || viewMode !== 'slider') return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = (x / rect.width) * 100;
    setSliderPosition(Math.max(0, Math.min(100, percentage)));
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.25, 1));
  };

  if (viewMode === 'slider') {
    return (
      <div className="bg-white rounded-lg overflow-hidden shadow-md" style={{ border: '2px solid #e3e8ef' }}>
        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: '2px solid #e3e8ef', background: 'linear-gradient(135deg, #f8fafb 0%, #ffffff 100%)' }}>
          <div>
            <h3 className="font-bold" style={{ color: '#003366' }}>Satellite Imagery Comparison - Slider View</h3>
            <p className="text-xs mt-1" style={{ color: '#6B7C93' }}>
              Drag the slider to compare images from different dates
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('side-by-side')}
              className="px-3 py-1.5 rounded text-xs font-medium transition-all"
              style={{ border: '2px solid #e3e8ef', color: '#003366' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f0f4f8'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              Side-by-Side View
            </button>
            <button
              onClick={handleZoomOut}
              disabled={zoom <= 1}
              className="p-2 rounded transition-all"
              style={{ border: '2px solid #e3e8ef', color: '#003366', opacity: zoom <= 1 ? 0.5 : 1 }}
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={handleZoomIn}
              disabled={zoom >= 3}
              className="p-2 rounded transition-all"
              style={{ border: '2px solid #e3e8ef', color: '#003366', opacity: zoom >= 3 ? 0.5 : 1 }}
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Slider Comparison */}
        <div
          className="relative overflow-hidden cursor-ew-resize select-none"
          style={{ height: '500px', backgroundColor: '#1a472a' }}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseUp}
        >
          {/* Real satellite map background (shared for slider) */}
          <div ref={sliderMapContainerRef} className="absolute inset-0" style={{ zIndex: 0 }} />

          {/* Current Image overlay (Background layer) */}
          <div className="absolute inset-0" style={{ zIndex: 1 }}>
            <img
              src={displayCurrentImage}
              alt="Current Satellite"
              className="w-full h-full"
              style={{ 
                objectFit: 'cover',
                objectPosition: 'center center',
                transform: `scale(${Math.max(zoom, 1.3)})`,
                transformOrigin: 'center center',
                transition: isDragging ? 'none' : 'transform 0.3s' 
              }}
              draggable={false}
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
            <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-4 py-2 rounded-lg shadow-lg" style={{ border: '2px solid #138808' }}>
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: '#138808' }}>
                <Calendar className="w-3.5 h-3.5" />
                Current: {new Date(currentDate).toLocaleDateString('en-IN')}
              </div>
            </div>
          </div>

          {/* Previous Image (Clipped) */}
          <div
            className="absolute inset-0"
            style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
          >
            <img
              src={displayPreviousImage}
              alt="Previous Satellite"
              className="w-full h-full"
              style={{ 
                objectFit: 'cover',
                objectPosition: 'center center',
                transform: `scale(${Math.max(zoom, 1.3)})`,
                transformOrigin: 'center center',
                transition: isDragging ? 'none' : 'transform 0.3s' 
              }}
              draggable={false}
            />
            <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm px-4 py-2 rounded-lg shadow-lg" style={{ border: '2px solid #ff9933' }}>
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: '#ff9933' }}>
                <Calendar className="w-3.5 h-3.5" />
                Previous: {new Date(previousDate).toLocaleDateString('en-IN')}
              </div>
            </div>
          </div>

          {/* Slider Handle */}
          <div
            className="absolute top-0 bottom-0 w-1 cursor-ew-resize"
            style={{
              left: `${sliderPosition}%`,
              backgroundColor: '#003366',
              transform: 'translateX(-50%)',
              boxShadow: '0 0 10px rgba(0, 51, 102, 0.5)'
            }}
          >
            <div
              className="absolute top-1/2 left-1/2 w-10 h-10 rounded-full flex items-center justify-center shadow-lg"
              style={{
                backgroundColor: '#003366',
                transform: 'translate(-50%, -50%)',
                border: '3px solid white'
              }}
            >
              <div className="flex gap-0.5">
                <div className="w-0.5 h-4 bg-white rounded" />
                <div className="w-0.5 h-4 bg-white rounded" />
              </div>
            </div>
          </div>
        </div>

        {/* Zoom Indicator */}
        <div className="px-6 py-3 flex items-center justify-between" style={{ borderTop: '2px solid #e3e8ef', backgroundColor: '#f8fafb' }}>
          <div className="text-xs" style={{ color: '#6B7C93' }}>
            Zoom: {(zoom * 100).toFixed(0)}%
          </div>
          <div className="text-xs" style={{ color: '#6B7C93' }}>
            Drag the slider to compare • Click zoom buttons to zoom in/out
          </div>
        </div>
      </div>
    );
  }

  // Side-by-Side View
  return (
    <div className="bg-white rounded-lg overflow-hidden shadow-md" style={{ border: '2px solid #e3e8ef' }}>
      {/* Header */}
      <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: '2px solid #e3e8ef', background: 'linear-gradient(135deg, #f8fafb 0%, #ffffff 100%)' }}>
        <div>
          <h3 className="font-bold" style={{ color: '#003366' }}>Satellite Imagery Comparison - Side by Side</h3>
          <p className="text-xs mt-1" style={{ color: '#6B7C93' }}>
            Compare satellite images captured on different dates
          </p>
        </div>
        <button
          onClick={() => setViewMode('slider')}
          className="px-3 py-1.5 rounded text-xs font-medium transition-all"
          style={{ border: '2px solid #e3e8ef', color: '#003366' }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f0f4f8'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          Switch to Slider View
        </button>
      </div>

      <div className="grid grid-cols-2 gap-0">
        {/* Previous Image */}
        <div className="relative" style={{ borderRight: '2px solid #e3e8ef' }}>
          <div className="absolute top-0 left-0 right-0 z-10 px-4 py-3 flex items-center justify-between">
            <div className="bg-white/95 backdrop-blur-sm px-4 py-2 rounded-lg shadow-lg" style={{ border: '2px solid #ff9933' }}>
              <div className="text-xs font-semibold mb-1" style={{ color: '#6B7C93' }}>PREVIOUS IMAGE</div>
              <div className="flex items-center gap-2 text-sm font-bold" style={{ color: '#ff9933' }}>
                <Calendar className="w-4 h-4" />
                {new Date(previousDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
            </div>
          </div>
          
          <div className="relative overflow-hidden" style={{ height: '500px' }}>
            {/* Real satellite map background */}
            <div ref={prevMapContainerRef} className="absolute inset-0" style={{ zIndex: 0 }} />
            {loading && !previousImage && !fallbackBeforeImage ? (
              <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.3)', zIndex: 1 }}>
                <div className="text-center">
                  <div className="animate-spin w-8 h-8 border-4 rounded-full mx-auto mb-3" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#00C853' }} />
                  <div className="text-sm text-white">Loading satellite imagery...</div>
                </div>
              </div>
            ) : previousImage || fallbackBeforeImage ? (
            <img
              src={sideBySidePreviousImage}
              alt="Previous Satellite - 1 month ago"
              className="absolute inset-0 w-full h-full transition-transform hover:scale-105"
              style={{ 
                objectFit: 'cover',
                objectPosition: 'center center',
                transform: 'scale(1.3)',
                transformOrigin: 'center center',
                zIndex: 1
              }}
              draggable={false}
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
            ) : null}
            
            {/* Approved Area Overlay - clean thin green boundary */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 2 }} viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <filter id="textShadow" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="0.2" dy="0.2" stdDeviation="0.4" floodColor="#000000" floodOpacity="0.8"/>
                </filter>
              </defs>
              {/* Main boundary stroke - thin clean green dashed line */}
              <rect
                x={approvedRect.x} y={approvedRect.y} width={approvedRect.width} height={approvedRect.height}
                fill="none"
                stroke="#00FF00"
                strokeWidth="0.8"
                strokeDasharray="3,1.5"
              />
              {/* Corner markers - small and clean */}
              {[[approvedRect.x, approvedRect.y], [approvedRect.x + approvedRect.width, approvedRect.y], 
                [approvedRect.x, approvedRect.y + approvedRect.height], [approvedRect.x + approvedRect.width, approvedRect.y + approvedRect.height]].map(([cx, cy], i) => (
                <g key={i}>
                  <circle cx={cx} cy={cy} r="1" fill="#00FF00" stroke="#FFFFFF" strokeWidth="0.3" />
                </g>
              ))}
              {/* Label background - compact and clean */}
              <rect x="30" y="46" width="40" height="11" rx="1.5" fill="rgba(0, 0, 0, 0.65)" stroke="#00FF00" strokeWidth="0.25" />
              <text x="50" y="50.5" textAnchor="middle" fill="#00FF00" fontSize="3.5" fontWeight="bold" filter="url(#textShadow)">
                APPROVED BOUNDARY
              </text>
              <text x="50" y="55" textAnchor="middle" fill="#FFFFFF" fontSize="2.6" fontWeight="600">
                {approvedArea.toLocaleString()} m²
              </text>
            </svg>
          </div>

          <div className="px-4 py-3" style={{ backgroundColor: '#fff9f0', borderTop: '2px solid #ff9933' }}>
            <div className="flex items-center gap-2 text-xs" style={{ color: '#6B7C93' }}>
              <CheckCircle className="w-3.5 h-3.5" style={{ color: '#138808' }} />
              <span>Compliant - Within approved boundaries</span>
            </div>
          </div>
        </div>

        {/* Current Image */}
        <div className="relative">
          <div className="absolute top-0 left-0 right-0 z-10 px-4 py-3 flex items-center justify-between">
            <div className="bg-white/95 backdrop-blur-sm px-4 py-2 rounded-lg shadow-lg" style={{ border: '2px solid #138808' }}>
              <div className="text-xs font-semibold mb-1" style={{ color: '#6B7C93' }}>CURRENT IMAGE</div>
              <div className="flex items-center gap-2 text-sm font-bold" style={{ color: '#138808' }}>
                <Calendar className="w-4 h-4" />
                {new Date(currentDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
            </div>
          </div>
          
          <div className="relative overflow-hidden" style={{ height: '500px' }}>
            {/* Real satellite map background */}
            <div ref={currMapContainerRef} className="absolute inset-0" style={{ zIndex: 0 }} />
            {loading && !currentImage && !fallbackAfterImage ? (
              <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.3)', zIndex: 1 }}>
                <div className="text-center">
                  <div className="animate-spin w-8 h-8 border-4 rounded-full mx-auto mb-3" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#FF1744' }} />
                  <div className="text-sm text-white">Loading satellite imagery...</div>
                </div>
              </div>
            ) : currentImage || fallbackAfterImage ? (
            <img
              src={sideBySideCurrentImage}
              alt="Current Satellite - Latest"
              className="absolute inset-0 w-full h-full transition-transform hover:scale-105"
              style={{ 
                objectFit: 'cover',
                objectPosition: 'center center',
                transform: 'scale(1.3)',
                transformOrigin: 'center center',
                zIndex: 1
              }}
              draggable={false}
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
            ) : null}
            
            {/* Approved boundary + Detected Violation Overlay */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 2 }} viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <filter id="labelShadow" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="0.2" dy="0.2" stdDeviation="0.4" floodColor="#000000" floodOpacity="0.8"/>
                </filter>
                <pattern id="dangerStripes" patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(255,0,0,0.15)" strokeWidth="2"/>
                </pattern>
              </defs>
              
              {/* Approved Area - thin clean green dashed line */}
              <rect
                x={approvedRect.x} y={approvedRect.y} width={approvedRect.width} height={approvedRect.height}
                fill="none"
                stroke="#00FF00"
                strokeWidth="0.6"
                strokeDasharray="3,1.5"
                opacity="0.9"
              />
              
              {/* Detected current boundary - clean solid red line */}
              <rect
                x={detectedX} y={detectedY} width={detectedWidth} height={detectedHeight}
                fill="none"
                stroke={hasDeviation ? '#FF0000' : '#00FF00'}
                strokeWidth="1.2"
              />
              {/* Corner markers for detected boundary - small and clean */}
              {[[detectedX, detectedY], [detectedX + detectedWidth, detectedY], 
                [detectedX, detectedY + detectedHeight], [detectedX + detectedWidth, detectedY + detectedHeight]].map(([cx, cy], i) => (
                <g key={i}>
                  <circle cx={cx} cy={cy} r="1" fill={hasDeviation ? '#FF0000' : '#00FF00'} stroke="#FFFFFF" strokeWidth="0.3" />
                </g>
              ))}
              
              {/* Violation extension zones - subtle highlight */}
              {hasDeviation && rightExtension > 0 && (
                <rect
                  x={approvedRight} y={approvedRect.y} width={rightExtension} height={approvedRect.height}
                  fill="rgba(255, 0, 0, 0.12)"
                />
              )}
              {hasDeviation && leftExtension > 0 && (
                <rect
                  x={detectedX} y={approvedRect.y} width={leftExtension} height={approvedRect.height}
                  fill="rgba(255, 0, 0, 0.12)"
                />
              )}
              {hasDeviation && topExtension > 0 && (
                <rect
                  x={approvedRect.x} y={detectedY} width={approvedRect.width} height={topExtension}
                  fill="rgba(255, 0, 0, 0.12)"
                />
              )}
              {hasDeviation && bottomExtension > 0 && (
                <rect
                  x={approvedRect.x} y={approvedBottom} width={approvedRect.width} height={bottomExtension}
                  fill="rgba(255, 0, 0, 0.12)"
                />
              )}

              {useMockSideBySide && (
                <rect
                  x={mockChangeRect.x}
                  y={mockChangeRect.y}
                  width={mockChangeRect.width}
                  height={mockChangeRect.height}
                  fill="rgba(255, 0, 0, 0.12)"
                />
              )}

              {/* Violation Label - clean and compact */}
              <rect 
                x="55" y="25" width="36" height="24" rx="1.5" 
                fill={hasDeviation ? 'rgba(180, 0, 0, 0.9)' : 'rgba(0, 120, 50, 0.9)'}
                filter="url(#labelShadow)"
              />
              <text x="73" y="34" textAnchor="middle" fill="white" fontSize="3.2" fontWeight="bold">
                {hasDeviation ? 'UNAUTHORIZED' : 'WITHIN'}
              </text>
              <text x="73" y="40" textAnchor="middle" fill="white" fontSize="3.2" fontWeight="bold">
                {hasDeviation ? 'EXTENSION' : 'APPROVED'}
              </text>
              <text x="73" y="46" textAnchor="middle" fill={hasDeviation ? '#FFD0D0' : 'rgba(255,255,255,0.95)'} fontSize="2.8" fontWeight="600">
                {hasDeviation ? `+${deviation.toLocaleString()} m²` : '0 m²'}
              </text>
            </svg>
          </div>

          <div className="px-4 py-3" style={{ backgroundColor: hasDeviation ? '#fee2e2' : '#E8F5E9', borderTop: `2px solid ${hasDeviation ? '#c41e3a' : '#2E7D32'}` }}>
            <div className="flex items-center gap-2 text-xs" style={{ color: hasDeviation ? '#c41e3a' : '#2E7D32' }}>
              {hasDeviation ? <AlertTriangle className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
              <span className="font-semibold">
                {hasDeviation ? `Violation Detected - ${violationType} (+${deviation.toLocaleString()} m2)` : 'No deviation detected - Within approved boundaries'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Comparison Summary */}
      {showDifferences && (
        <div className="px-6 py-4" style={{ borderTop: '2px solid #e3e8ef', backgroundColor: '#f8fafb' }}>
          <h4 className="text-sm font-bold mb-3" style={{ color: '#003366' }}>Detected Changes</h4>
          <div className="grid grid-cols-3 gap-4">
            <div className="p-3 rounded-lg" style={{ backgroundColor: hasDeviation ? '#fee2e2' : '#E8F5E9', border: `2px solid ${hasDeviation ? '#c41e3a' : '#2E7D32'}` }}>
              <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Area Increase</div>
              <div className="text-lg font-bold" style={{ color: hasDeviation ? '#c41e3a' : '#2E7D32' }}>+{deviation.toLocaleString()} m2</div>
              <div className="text-xs" style={{ color: hasDeviation ? '#c41e3a' : '#2E7D32' }}>
                {hasDeviation ? `+${deviationPercent.toFixed(1)}% over approved` : 'Within approved boundary'}
              </div>
            </div>
            <div className="p-3 rounded-lg" style={{ backgroundColor: '#fff3e0', border: '2px solid #ff9933' }}>
              <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Time Period</div>
              <div className="text-lg font-bold" style={{ color: '#ff9933' }}>1 Month</div>
              <div className="text-xs" style={{ color: '#ff9933' }}>Between inspections</div>
            </div>
            <div className="p-3 rounded-lg" style={{ backgroundColor: severity === 'none' ? '#E8F5E9' : severity === 'low' ? '#FFFDE7' : severity === 'medium' ? '#FFF3E0' : '#FEE2E2', border: `2px solid ${severity === 'none' ? '#2E7D32' : severity === 'low' ? '#F9A825' : severity === 'medium' ? '#F57C00' : '#c41e3a'}` }}>
              <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Severity Level</div>
              <div className="text-lg font-bold" style={{ color: severity === 'none' ? '#2E7D32' : severity === 'low' ? '#F9A825' : severity === 'medium' ? '#F57C00' : '#c41e3a' }}>
                {severityLabel}
              </div>
              <div className="text-xs" style={{ color: severity === 'none' ? '#2E7D32' : severity === 'low' ? '#F9A825' : severity === 'medium' ? '#F57C00' : '#c41e3a' }}>
                {severity === 'high' ? 'Immediate action required' : severity === 'medium' ? 'Action recommended' : severity === 'low' ? 'Monitor regularly' : 'Compliant'}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="p-3 rounded-lg" style={{ backgroundColor: '#E8F5E9', border: '2px solid #2E7D32' }}>
              <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Vegetation Loss</div>
              <div className="text-lg font-bold" style={{ color: '#2E7D32' }}>
                {displayMetrics?.vegetationLossPercent !== undefined ? `${displayMetrics.vegetationLossPercent.toFixed(1)}%` : '—'}
              </div>
              <div className="text-xs" style={{ color: '#6B7C93' }}>NDVI-based analysis</div>
            </div>
            <div className="p-3 rounded-lg" style={{ backgroundColor: '#FFF3E0', border: '2px solid #F57C00' }}>
              <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Built-up Increase</div>
              <div className="text-lg font-bold" style={{ color: '#F57C00' }}>
                {displayMetrics?.builtUpIncreasePercent !== undefined ? `${displayMetrics.builtUpIncreasePercent.toFixed(1)}%` : '—'}
              </div>
              <div className="text-xs" style={{ color: '#6B7C93' }}>Pixel-level detection</div>
            </div>
            <div className="p-3 rounded-lg" style={{ backgroundColor: '#E3F2FD', border: '2px solid #1565C0' }}>
              <div className="text-xs mb-1" style={{ color: '#6B7C93' }}>Change Area</div>
              <div className="text-lg font-bold" style={{ color: '#1565C0' }}>
                {displayMetrics?.changeAreaApproxSqKm !== undefined ? `${displayMetrics.changeAreaApproxSqKm.toFixed(3)} km²` : '—'}
              </div>
              <div className="text-xs" style={{ color: '#6B7C93' }}>Approx. affected zone</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            {ndviBefore && (
              <div className="p-3 rounded-lg" style={{ border: '2px solid #e3e8ef' }}>
                <div className="text-xs mb-1 font-semibold" style={{ color: '#6B7C93' }}>NDVI Before (1 month ago)</div>
                <img src={ndviBefore} alt="NDVI Before" className="w-full h-40 object-cover rounded" />
              </div>
            )}
            {ndviAfter && (
              <div className="p-3 rounded-lg" style={{ border: '2px solid #e3e8ef' }}>
                <div className="text-xs mb-1 font-semibold" style={{ color: '#6B7C93' }}>NDVI After (Latest)</div>
                <img src={ndviAfter} alt="NDVI After" className="w-full h-40 object-cover rounded" />
              </div>
            )}
          </div>
          {changeMask && (
            <div className="mt-4 p-3 rounded-lg" style={{ border: '2px solid #e3e8ef' }}>
              <div className="text-xs mb-2" style={{ color: '#6B7C93' }}>Change Mask</div>
              <img src={changeMask} alt="Change Mask" className="w-full h-40 object-cover rounded" />
            </div>
          )}
          {loading && (
            <div className="mt-2 text-xs" style={{ color: '#6B7C93' }}>
              Loading satellite imagery…
            </div>
          )}
          {error && (
            <div className="mt-2 text-xs" style={{ color: '#c41e3a' }}>
              {error}
            </div>
          )}

          {/* Automated Alert Section - Only shown when violation is detected */}
          {hasDeviation && (
            <div className="mt-6 p-4 rounded-lg" style={{ 
              background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)', 
              border: '2px solid #0f3460'
            }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#c41e3a20' }}>
                    <Bell className="w-5 h-5" style={{ color: '#FF6B6B' }} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Automated Alert System</h4>
                    <p className="text-xs" style={{ color: '#a0aec0' }}>Send violation alerts to industry & authorities</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {alertSent ? (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ backgroundColor: '#10B98120' }}>
                      <CheckCheck className="w-4 h-4" style={{ color: '#10B981' }} />
                      <span className="text-xs font-medium" style={{ color: '#10B981' }}>Alerts Sent</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ backgroundColor: '#F5970020' }}>
                      <Clock className="w-4 h-4" style={{ color: '#F59700' }} />
                      <span className="text-xs font-medium" style={{ color: '#F59700' }}>Pending</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Alert Recipients */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="p-3 rounded-lg" style={{ backgroundColor: '#ffffff08', border: '1px solid #ffffff15' }}>
                  <div className="flex items-center gap-2 mb-2">
                    <Building2 className="w-4 h-4" style={{ color: '#60a5fa' }} />
                    <span className="text-xs font-semibold text-white">Industry Notification</span>
                  </div>
                  <div className="text-xs" style={{ color: '#a0aec0' }}>
                    Plot ID: <span className="font-medium text-white">{plotId}</span>
                  </div>
                  <div className="text-xs mt-1" style={{ color: '#a0aec0' }}>
                    Status: {alertSent && alertResponse?.sentTo.industry ? (
                      <span style={{ color: '#10B981' }}>✓ Notified</span>
                    ) : alertSending ? (
                      <span style={{ color: '#F59700' }}>Sending...</span>
                    ) : (
                      <span style={{ color: '#a0aec0' }}>Ready to send</span>
                    )}
                  </div>
                </div>
                <div className="p-3 rounded-lg" style={{ backgroundColor: '#ffffff08', border: '1px solid #ffffff15' }}>
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-4 h-4" style={{ color: '#f472b6' }} />
                    <span className="text-xs font-semibold text-white">Authority Alert</span>
                  </div>
                  <div className="text-xs" style={{ color: '#a0aec0' }}>
                    CSIDC Regional Office
                  </div>
                  <div className="text-xs mt-1" style={{ color: '#a0aec0' }}>
                    Status: {alertSent && alertResponse?.sentTo.authority ? (
                      <span style={{ color: '#10B981' }}>✓ Notified</span>
                    ) : alertSending ? (
                      <span style={{ color: '#F59700' }}>Sending...</span>
                    ) : (
                      <span style={{ color: '#a0aec0' }}>Ready to send</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Alert Details */}
              <div className="p-3 rounded-lg mb-4" style={{ backgroundColor: '#c41e3a15', border: '1px solid #c41e3a40' }}>
                <div className="grid grid-cols-4 gap-3 text-xs">
                  <div>
                    <div style={{ color: '#a0aec0' }}>Violation Type</div>
                    <div className="font-semibold" style={{ color: '#FF6B6B' }}>{violationType}</div>
                  </div>
                  <div>
                    <div style={{ color: '#a0aec0' }}>Encroachment</div>
                    <div className="font-semibold" style={{ color: '#FF6B6B' }}>+{deviation.toLocaleString()} m²</div>
                  </div>
                  <div>
                    <div style={{ color: '#a0aec0' }}>Severity</div>
                    <div className="font-semibold" style={{ 
                      color: severity === 'high' ? '#FF6B6B' : severity === 'medium' ? '#F59700' : '#F5D700' 
                    }}>
                      {severity.charAt(0).toUpperCase() + severity.slice(1)}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: '#a0aec0' }}>Detection Date</div>
                    <div className="font-semibold text-white">{new Date(currentDate).toLocaleDateString('en-IN')}</div>
                  </div>
                </div>
              </div>

              {/* Alert Action Button */}
              {!alertSent ? (
                <button
                  onClick={handleSendAlert}
                  disabled={alertSending}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium text-white transition-all"
                  style={{ 
                    background: alertSending 
                      ? 'linear-gradient(135deg, #4a5568 0%, #2d3748 100%)' 
                      : 'linear-gradient(135deg, #c41e3a 0%, #991b2e 100%)',
                    cursor: alertSending ? 'not-allowed' : 'pointer',
                    boxShadow: alertSending ? 'none' : '0 4px 15px rgba(196, 30, 58, 0.4)'
                  }}
                  onMouseEnter={(e) => !alertSending && (e.currentTarget.style.transform = 'translateY(-1px)')}
                  onMouseLeave={(e) => !alertSending && (e.currentTarget.style.transform = 'translateY(0)')}
                >
                  {alertSending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending Alerts...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Send Alert to Industry & Authority
                    </>
                  )}
                </button>
              ) : (
                <div className="p-3 rounded-lg" style={{ backgroundColor: '#10B98115', border: '1px solid #10B98140' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#10B98130' }}>
                      <CheckCheck className="w-4 h-4" style={{ color: '#10B981' }} />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium" style={{ color: '#10B981' }}>
                        Alerts Successfully Sent
                      </div>
                      <div className="text-xs" style={{ color: '#a0aec0' }}>
                        Alert ID: {alertResponse?.alertId} • {alertResponse?.timestamp ? new Date(alertResponse.timestamp).toLocaleString('en-IN') : ''}
                      </div>
                    </div>
                  </div>
                  {alertResponse?.message && (
                    <div className="mt-2 text-xs" style={{ color: '#a0aec0' }}>
                      {alertResponse.message}
                    </div>
                  )}
                </div>
              )}

              {alertError && (
                <div className="mt-3 p-3 rounded-lg" style={{ backgroundColor: '#c41e3a15', border: '1px solid #c41e3a40' }}>
                  <div className="flex items-center gap-2 text-xs" style={{ color: '#FF6B6B' }}>
                    <AlertTriangle className="w-4 h-4" />
                    {alertError}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Vegetation Alert Section - When vegetation is less than 10% (or loss > 90%) 
              For demo purposes, also shows when significant vegetation loss detected (> 10%) */}
          {displayMetrics?.vegetationLossPercent !== undefined && (
            // Show if: remaining vegetation < 10% OR vegetation loss >= 10% (for demo)
            (100 - displayMetrics.vegetationLossPercent < 10 || displayMetrics.vegetationLossPercent >= 10) && (
            <div className="mt-6 p-4 rounded-lg" style={{ 
              background: 'linear-gradient(135deg, #1a2e1a 0%, #163e21 100%)', 
              border: '2px solid #0f6034'
            }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#f5920020' }}>
                    <Trees className="w-5 h-5" style={{ color: '#F59700' }} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Vegetation Compliance Alert</h4>
                    <p className="text-xs" style={{ color: '#a0aec0' }}>
                      {(100 - (displayMetrics?.vegetationLossPercent || 0)) < 10 
                        ? 'Critical: Plant coverage below 10% threshold' 
                        : `Warning: ${displayMetrics?.vegetationLossPercent?.toFixed(1)}% vegetation loss detected`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {vegAlertSent ? (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ backgroundColor: '#10B98120' }}>
                      <CheckCircle className="w-4 h-4" style={{ color: '#10B981' }} />
                      <span className="text-xs font-medium" style={{ color: '#10B981' }}>Alert Sent</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ backgroundColor: '#F5970020' }}>
                      <AlertTriangle className="w-4 h-4" style={{ color: '#F59700' }} />
                      <span className="text-xs font-medium" style={{ color: '#F59700' }}>Low Vegetation</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Vegetation Details */}
              <div className="mb-4 p-3 rounded-lg" style={{ backgroundColor: 'rgba(0,0,0,0.3)' }}>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div style={{ color: '#a0aec0' }}>Current Vegetation</div>
                    <div className="font-bold text-lg" style={{ color: '#FF6B6B' }}>
                      {(100 - (displayMetrics?.vegetationLossPercent || 0)).toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div style={{ color: '#a0aec0' }}>Vegetation Loss</div>
                    <div className="font-bold text-lg" style={{ color: '#F59700' }}>
                      {displayMetrics?.vegetationLossPercent?.toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div style={{ color: '#a0aec0' }}>Required Min.</div>
                    <div className="font-bold text-lg" style={{ color: '#10B981' }}>10%</div>
                  </div>
                </div>
              </div>

              {/* Notification Targets */}
              <div className="mb-4 grid grid-cols-3 gap-3">
                <div className="p-3 rounded-lg text-center" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}>
                  <Building2 className="w-5 h-5 mx-auto mb-1" style={{ color: '#60a5fa' }} />
                  <div className="text-xs font-medium text-white">Industry</div>
                  <div className="text-xs" style={{ color: '#a0aec0' }}>
                    Status: {vegAlertSent && vegAlertResponse?.sentTo?.industry ? (
                      <span style={{ color: '#10B981' }}>Notified ✓</span>
                    ) : (
                      <span style={{ color: '#a0aec0' }}>Pending</span>
                    )}
                  </div>
                </div>
                <div className="p-3 rounded-lg text-center" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}>
                  <Shield className="w-5 h-5 mx-auto mb-1" style={{ color: '#f59e0b' }} />
                  <div className="text-xs font-medium text-white">CSIDC Authority</div>
                  <div className="text-xs" style={{ color: '#a0aec0' }}>
                    Status: {vegAlertSent && vegAlertResponse?.sentTo?.authority ? (
                      <span style={{ color: '#10B981' }}>Notified ✓</span>
                    ) : (
                      <span style={{ color: '#a0aec0' }}>Pending</span>
                    )}
                  </div>
                </div>
                <div className="p-3 rounded-lg text-center" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}>
                  <Leaf className="w-5 h-5 mx-auto mb-1" style={{ color: '#22c55e' }} />
                  <div className="text-xs font-medium text-white">Environment Dept</div>
                  <div className="text-xs" style={{ color: '#a0aec0' }}>
                    Status: {vegAlertSent && vegAlertResponse?.sentTo?.environmentDept ? (
                      <span style={{ color: '#10B981' }}>Notified ✓</span>
                    ) : (
                      <span style={{ color: '#a0aec0' }}>Pending</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Vegetation Alert Action Button */}
              {!vegAlertSent ? (
                <button
                  onClick={handleSendVegetationAlert}
                  disabled={vegAlertSending}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium text-white transition-all"
                  style={{ 
                    background: vegAlertSending 
                      ? 'linear-gradient(135deg, #4a5568 0%, #2d3748 100%)' 
                      : 'linear-gradient(135deg, #f59700 0%, #c47900 100%)',
                    cursor: vegAlertSending ? 'not-allowed' : 'pointer',
                    boxShadow: vegAlertSending ? 'none' : '0 4px 15px rgba(245, 151, 0, 0.4)'
                  }}
                  onMouseEnter={(e) => !vegAlertSending && (e.currentTarget.style.transform = 'translateY(-1px)')}
                  onMouseLeave={(e) => !vegAlertSending && (e.currentTarget.style.transform = 'translateY(0)')}
                >
                  {vegAlertSending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending Vegetation Alert...
                    </>
                  ) : (
                    <>
                      <Trees className="w-4 h-4" />
                      Send Low Vegetation Alert
                    </>
                  )}
                </button>
              ) : (
                <div className="p-3 rounded-lg" style={{ backgroundColor: '#10B98115', border: '1px solid #10B98140' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#10B98130' }}>
                      <CheckCheck className="w-4 h-4" style={{ color: '#10B981' }} />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium" style={{ color: '#10B981' }}>
                        Vegetation Alert Successfully Sent
                      </div>
                      <div className="text-xs" style={{ color: '#a0aec0' }}>
                        Alert ID: {vegAlertResponse?.alertId} • {vegAlertResponse?.timestamp ? new Date(vegAlertResponse.timestamp).toLocaleString('en-IN') : ''}
                      </div>
                    </div>
                  </div>
                  {vegAlertResponse?.complianceDeadline && (
                    <div className="mt-2 flex items-center gap-2 text-xs" style={{ color: '#f59700' }}>
                      <Clock className="w-3 h-3" />
                      Compliance deadline: {new Date(vegAlertResponse.complianceDeadline).toLocaleDateString('en-IN')}
                    </div>
                  )}
                  {vegAlertResponse?.message && (
                    <div className="mt-2 text-xs" style={{ color: '#a0aec0' }}>
                      {vegAlertResponse.message}
                    </div>
                  )}
                </div>
              )}

              {vegAlertError && (
                <div className="mt-3 p-3 rounded-lg" style={{ backgroundColor: '#f5970015', border: '1px solid #f5970040' }}>
                  <div className="flex items-center gap-2 text-xs" style={{ color: '#F59700' }}>
                    <AlertTriangle className="w-4 h-4" />
                    {vegAlertError}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
