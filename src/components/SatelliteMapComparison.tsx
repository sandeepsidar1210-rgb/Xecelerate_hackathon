import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Calendar, AlertTriangle, MapPin, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

interface SatelliteMapComparisonProps {
  plotId: string;
  coordinates: { lat: number; lon: number };
  approvedArea?: number;
  detectedArea?: number;
  violationType?: string;
  severity?: 'high' | 'medium' | 'low' | 'none';
  previousDate?: string;
  currentDate?: string;
}

function getComparisonDates() {
  const now = new Date();
  const latest = now.toISOString().slice(0, 10);
  const prev = new Date(now);
  prev.setMonth(prev.getMonth() - 1);
  const oneMonthAgo = prev.toISOString().slice(0, 10);
  return { latest, oneMonthAgo };
}

export default function SatelliteMapComparison({
  plotId,
  coordinates,
  approvedArea = 5000,
  detectedArea = 6200,
  violationType = 'Unauthorized Extension',
  severity = 'high',
  previousDate: previousDateProp,
  currentDate: currentDateProp
}: SatelliteMapComparisonProps) {
  const { latest, oneMonthAgo } = getComparisonDates();
  const previousDate = previousDateProp ?? oneMonthAgo;
  const currentDate = currentDateProp ?? latest;

  const previousMapRef = useRef<HTMLDivElement | null>(null);
  const currentMapRef = useRef<HTMLDivElement | null>(null);
  const previousInstanceRef = useRef<L.Map | null>(null);
  const currentInstanceRef = useRef<L.Map | null>(null);

  const deviation = Math.max(0, detectedArea - approvedArea);
  const deviationPercent = approvedArea > 0 ? (deviation / approvedArea) * 100 : 0;

  // Calculate boundary rectangle based on ACTUAL AREA in square meters
  // Using geographic calculations for accurate boundary representation
  const calculateBoundaries = () => {
    // 1 degree latitude ≈ 111,320 meters
    const metersPerDegreeLat = 111320;
    // 1 degree longitude varies with latitude: 111,320 * cos(latitude)
    const metersPerDegreeLon = 111320 * Math.cos(coordinates.lat * Math.PI / 180);
    
    // Calculate side length for approved area (assuming square plot)
    const approvedSideMeters = Math.sqrt(approvedArea);
    const halfApprovedSide = approvedSideMeters / 2;
    
    // Calculate side length for detected area (using sqrt for proper area scaling)
    // Area scales with square of linear dimension, so we use sqrt for side
    const detectedSideMeters = Math.sqrt(detectedArea);
    const halfDetectedSide = detectedSideMeters / 2;
    
    // Convert to lat/lon offsets
    const approvedLatOffset = halfApprovedSide / metersPerDegreeLat;
    const approvedLonOffset = halfApprovedSide / metersPerDegreeLon;
    
    const detectedLatOffset = halfDetectedSide / metersPerDegreeLat;
    const detectedLonOffset = halfDetectedSide / metersPerDegreeLon;
    
    return {
      approved: {
        north: coordinates.lat + approvedLatOffset,
        south: coordinates.lat - approvedLatOffset,
        east: coordinates.lon + approvedLonOffset,
        west: coordinates.lon - approvedLonOffset,
      },
      detected: {
        north: coordinates.lat + detectedLatOffset,
        south: coordinates.lat - detectedLatOffset,
        east: coordinates.lon + detectedLonOffset,
        west: coordinates.lon - detectedLonOffset,
      }
    };
  };

  const boundaries = calculateBoundaries();

  const initializeMap = (
    mapRef: React.MutableRefObject<HTMLDivElement | null>,
    instanceRef: React.MutableRefObject<L.Map | null>,
    showDetectedBoundary: boolean
  ) => {
    if (!mapRef.current || instanceRef.current) return;

    const map = L.map(mapRef.current, {
      center: [coordinates.lat, coordinates.lon],
      zoom: 17, // Higher zoom for better detail
      zoomControl: true,
      attributionControl: true,
    });

    instanceRef.current = map;

    // Add satellite imagery layer
    const imagery = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 19,
        attribution:
          'Imagery © Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
      }
    );
    imagery.addTo(map);

    // Draw approved boundary rectangle - ALWAYS shown on BOTH maps
    const approvedBounds = L.latLngBounds(
      [boundaries.approved.south, boundaries.approved.west],
      [boundaries.approved.north, boundaries.approved.east]
    );
    
    // Outer glow effect for approved boundary
    L.rectangle(approvedBounds, {
      color: '#00FF00',
      weight: 6,
      fill: false,
      opacity: 0.4,
      dashArray: '10, 6'
    }).addTo(map);
    
    // Main approved boundary - bright green dashed line
    L.rectangle(approvedBounds, {
      color: '#00FF00',
      weight: 3,
      fill: true,
      fillColor: '#00FF00',
      fillOpacity: showDetectedBoundary ? 0.08 : 0.15,
      dashArray: '10, 6'
    }).addTo(map).bindPopup('<div style="text-align:center;font-weight:bold;color:#00C853;font-size:14px;">APPROVED BOUNDARY</div><div style="text-align:center;color:#666;">Original permitted area</div>');

    // Add corner markers for approved boundary
    const approvedCorners = [
      [boundaries.approved.north, boundaries.approved.west],
      [boundaries.approved.north, boundaries.approved.east],
      [boundaries.approved.south, boundaries.approved.west],
      [boundaries.approved.south, boundaries.approved.east]
    ];
    
    approvedCorners.forEach(([lat, lng]) => {
      L.circleMarker([lat, lng], {
        radius: 5,
        color: '#00FF00',
        weight: 2,
        fill: true,
        fillOpacity: 1,
        fillColor: '#FFFFFF'
      }).addTo(map);
    });

    // Draw detected/current boundary rectangle (only on current map)
    if (showDetectedBoundary && severity !== 'none') {
      const detectedBounds = L.latLngBounds(
        [boundaries.detected.south, boundaries.detected.west],
        [boundaries.detected.north, boundaries.detected.east]
      );

      const boundaryColor = 
        severity === 'high' ? '#FF0000' :
        severity === 'medium' ? '#FF9100' :
        '#FFAB00';
      
      // Outer glow effect for violation boundary - THICK and visible
      L.rectangle(detectedBounds, {
        color: boundaryColor,
        weight: 10,
        fill: false,
        opacity: 0.5
      }).addTo(map);

      // Main detected boundary - SOLID THICK RED LINE
      L.rectangle(detectedBounds, {
        color: boundaryColor,
        weight: 5,
        fill: true,
        fillColor: boundaryColor,
        fillOpacity: 0.2
      }).addTo(map).bindPopup(`<div style="text-align:center;font-weight:bold;color:${boundaryColor};font-size:14px;">⚠️ DETECTED BOUNDARY</div><div style="text-align:center;color:#666;">+${deviation.toLocaleString()} m² unauthorized</div>`);
      
      // Add corner markers for detected boundary to emphasize the difference
      const corners = [
        [boundaries.detected.north, boundaries.detected.west],
        [boundaries.detected.north, boundaries.detected.east],
        [boundaries.detected.south, boundaries.detected.west],
        [boundaries.detected.south, boundaries.detected.east]
      ];
      
      corners.forEach(([lat, lng]) => {
        L.circleMarker([lat, lng], {
          radius: 6,
          color: boundaryColor,
          weight: 2,
          fill: true,
          fillOpacity: 1,
          fillColor: '#FFFFFF'
        }).addTo(map);
      });
    }

    // Add center marker - enhanced visibility
    L.circleMarker([coordinates.lat, coordinates.lon], {
      radius: 8,
      color: '#FFFFFF',
      weight: 3,
      fill: true,
      fillOpacity: 1,
      fillColor: '#003366'
    }).addTo(map).bindPopup(`<div style="text-align:center;"><strong>${plotId}</strong><br/><span style="color:#666;">${coordinates.lat.toFixed(4)}, ${coordinates.lon.toFixed(4)}</span></div>`);
    
    // Add outer ring for better visibility
    L.circleMarker([coordinates.lat, coordinates.lon], {
      radius: 14,
      color: '#003366',
      weight: 2,
      fill: false,
      opacity: 0.6
    }).addTo(map);

    // Add scale
    L.control.scale({ imperial: false }).addTo(map);
  };

  useEffect(() => {
    initializeMap(previousMapRef, previousInstanceRef, false);
    initializeMap(currentMapRef, currentInstanceRef, true);

    return () => {
      if (previousInstanceRef.current) {
        previousInstanceRef.current.remove();
        previousInstanceRef.current = null;
      }
      if (currentInstanceRef.current) {
        currentInstanceRef.current.remove();
        currentInstanceRef.current = null;
      }
    };
  }, [coordinates.lat, coordinates.lon]);

  // Sync maps on move - BIDIRECTIONAL
  useEffect(() => {
    if (!previousInstanceRef.current || !currentInstanceRef.current) return;

    let syncing = false;

    const syncCurrentToPrevoius = () => {
      if (syncing || !previousInstanceRef.current || !currentInstanceRef.current) return;
      syncing = true;
      const center = previousInstanceRef.current.getCenter();
      const zoom = previousInstanceRef.current.getZoom();
      currentInstanceRef.current.setView(center, zoom, { animate: false });
      setTimeout(() => { syncing = false; }, 50);
    };

    const syncPreviousToCurrent = () => {
      if (syncing || !previousInstanceRef.current || !currentInstanceRef.current) return;
      syncing = true;
      const center = currentInstanceRef.current.getCenter();
      const zoom = currentInstanceRef.current.getZoom();
      previousInstanceRef.current.setView(center, zoom, { animate: false });
      setTimeout(() => { syncing = false; }, 50);
    };

    previousInstanceRef.current.on('move', syncCurrentToPrevoius);
    previousInstanceRef.current.on('zoom', syncCurrentToPrevoius);
    currentInstanceRef.current.on('move', syncPreviousToCurrent);
    currentInstanceRef.current.on('zoom', syncPreviousToCurrent);

    return () => {
      if (previousInstanceRef.current) {
        previousInstanceRef.current.off('move', syncCurrentToPrevoius);
        previousInstanceRef.current.off('zoom', syncCurrentToPrevoius);
      }
      if (currentInstanceRef.current) {
        currentInstanceRef.current.off('move', syncPreviousToCurrent);
        currentInstanceRef.current.off('zoom', syncPreviousToCurrent);
      }
    };
  }, []);

  const getSeverityColor = () => {
    switch (severity) {
      case 'high': return '#C62828';
      case 'medium': return '#F9A825';
      case 'low': return '#FF6F00';
      default: return '#2E7D32';
    }
  };

  const getSeverityLabel = () => {
    switch (severity) {
      case 'high': return 'High Risk';
      case 'medium': return 'Moderate Risk';
      case 'low': return 'Low Risk';
      default: return 'Compliant';
    }
  };

  return (
    <div className="bg-white rounded-lg overflow-hidden shadow-md" style={{ border: '2px solid #e3e8ef' }}>
      {/* Header */}
      <div className="px-6 py-4" style={{ borderBottom: '2px solid #e3e8ef', background: 'linear-gradient(135deg, #f8fafb 0%, #ffffff 100%)' }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-bold text-lg" style={{ color: '#003366' }}>
              Interactive Satellite Map Comparison - {plotId}
            </h3>
            <p className="text-sm" style={{ color: '#6B7C93' }}>
              Left: Previous satellite imagery (1 month ago) | Right: Current imagery with detected boundaries
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ backgroundColor: getSeverityColor() + '20', border: `1px solid ${getSeverityColor()}` }}>
            <AlertTriangle className="w-4 h-4" style={{ color: getSeverityColor() }} />
            <span className="text-xs font-semibold" style={{ color: getSeverityColor() }}>
              {getSeverityLabel()}
            </span>
          </div>
        </div>

        {/* Violation Info */}
        {severity !== 'none' && (
          <div className="grid grid-cols-3 gap-4 text-xs">
            <div style={{ backgroundColor: '#f0f4f8', padding: '8px 12px', borderRadius: '6px' }}>
              <div style={{ color: '#6B7C93', marginBottom: '4px' }}>Violation Type</div>
              <div className="font-semibold" style={{ color: '#003366' }}>{violationType}</div>
            </div>
            <div style={{ backgroundColor: '#f0f4f8', padding: '8px 12px', borderRadius: '6px' }}>
              <div style={{ color: '#6B7C93', marginBottom: '4px' }}>Approved Area</div>
              <div className="font-semibold" style={{ color: '#2E7D32' }}>{approvedArea?.toLocaleString()} m²</div>
            </div>
            <div style={{ backgroundColor: '#f0f4f8', padding: '8px 12px', borderRadius: '6px' }}>
              <div style={{ color: '#6B7C93', marginBottom: '4px' }}>Detected Area</div>
              <div className="font-semibold" style={{ color: getSeverityColor() }}>
                {detectedArea?.toLocaleString()} m² (+{deviationPercent.toFixed(1)}%)
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Maps Container */}
      <div className="grid grid-cols-2 gap-0" style={{ minHeight: '600px' }}>
        {/* Previous Map */}
        <div className="relative" style={{ borderRight: '2px solid #e3e8ef', backgroundColor: '#f0f4f8' }}>
          <div ref={previousMapRef} className="absolute inset-0" style={{ zIndex: 10 }} />
          
          {/* Overlay Label */}
          <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm px-4 py-2 rounded-lg shadow-lg z-20" style={{ border: '2px solid #ff9933' }}>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" style={{ color: '#ff9933' }} />
              <div>
                <div className="text-xs font-semibold" style={{ color: '#ff9933' }}>PREVIOUS SATELLITE</div>
                <div className="text-xs" style={{ color: '#6B7C93' }}>
                  {new Date(previousDate).toLocaleDateString('en-IN', { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Legend - Previous (Left) */}
          <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm px-3 py-2 rounded-lg shadow-lg z-20 text-xs space-y-1.5">
            <div className="font-semibold mb-1" style={{ color: '#003366', borderBottom: '1px solid #e3e8ef', paddingBottom: '4px' }}>Before State</div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: 'transparent', border: '2px dashed #00FF00' }} />
              <span style={{ color: '#00C853', fontWeight: 600 }}>Approved: {approvedArea.toLocaleString()} m²</span>
            </div>
          </div>

          {/* Info Badge */}
          <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm px-3 py-2 rounded-lg shadow-lg z-20 text-xs" style={{ color: '#6B7C93' }}>
            1 month ago
          </div>
        </div>

        {/* Current Map */}
        <div className="relative" style={{ backgroundColor: '#f0f4f8' }}>
          <div ref={currentMapRef} className="absolute inset-0" style={{ zIndex: 10 }} />
          
          {/* Overlay Label */}
          <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-4 py-2 rounded-lg shadow-lg z-20" style={{ border: `2px solid ${severity === 'none' ? '#2E7D32' : getSeverityColor()}` }}>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" style={{ color: severity === 'none' ? '#2E7D32' : getSeverityColor() }} />
              <div>
                <div className="text-xs font-semibold" style={{ color: severity === 'none' ? '#2E7D32' : getSeverityColor() }}>CURRENT SATELLITE</div>
                <div className="text-xs" style={{ color: '#6B7C93' }}>
                  {new Date(currentDate).toLocaleDateString('en-IN', { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Legend - Current (Right) */}
          <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm px-3 py-2 rounded-lg shadow-lg z-20 text-xs space-y-1.5">
            <div className="font-semibold mb-1" style={{ color: '#003366', borderBottom: '1px solid #e3e8ef', paddingBottom: '4px' }}>Current State</div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: 'transparent', border: '2px dashed #00FF00' }} />
              <span style={{ color: '#00C853', fontWeight: 500 }}>Approved</span>
            </div>
            {severity !== 'none' && (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: getSeverityColor() + '40', border: `2px solid ${getSeverityColor()}` }} />
                <span style={{ color: getSeverityColor(), fontWeight: 600 }}>Detected: {detectedArea.toLocaleString()} m²</span>
              </div>
            )}
            {severity !== 'none' && (
              <div className="pt-1 mt-1" style={{ borderTop: '1px solid #e3e8ef', color: getSeverityColor(), fontWeight: 700 }}>
                ⚠ Deviation: +{deviation.toLocaleString()} m²
              </div>
            )}
          </div>

          {/* Info Badge */}
          <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm px-3 py-2 rounded-lg shadow-lg z-20 text-xs" style={{ color: '#6B7C93' }}>
            Latest imagery
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-3" style={{ borderTop: '2px solid #e3e8ef', backgroundColor: '#f8fafb' }}>
        <div className="flex items-center justify-between text-xs" style={{ color: '#6B7C93' }}>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5" />
            <span>Location: {coordinates.lat.toFixed(4)}°N, {coordinates.lon.toFixed(4)}°E</span>
          </div>
          <div>
            Interactive maps • Zoom and pan synchronized • Boundaries show encroachment detection
          </div>
        </div>
      </div>
    </div>
  );
}
