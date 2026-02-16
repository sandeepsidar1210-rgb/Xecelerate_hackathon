import { useState, useMemo } from 'react';
import { Satellite, MapPin, AlertTriangle, CheckCircle, Layers, Building2, TrendingDown, Shield, Activity } from 'lucide-react';
import CSIDCMapView, { generateAllZones, Zone, PlotPoly } from './CSIDCMapView';

/* ── Helpers ── */

const getCatLabel = (cat: Zone['cat']) => {
  switch (cat) {
    case 'land-bank': return 'Land Bank / SEZ';
    case 'industrial-area': return 'Industrial Area';
    case 'old-industrial': return 'Old Industrial';
    case 'directorate': return 'Directorate';
  }
};

const getCatColor = (cat: Zone['cat']) => {
  switch (cat) {
    case 'land-bank': return '#EC407A';
    case 'industrial-area': return '#EF5350';
    case 'old-industrial': return '#8D6E63';
    case 'directorate': return '#42A5F5';
  }
};

const getComplianceStatus = (c: number): 'compliant' | 'moderate' | 'high-risk' =>
  c >= 80 ? 'compliant' : c >= 60 ? 'moderate' : 'high-risk';

const getStatusColor = (status: string) => {
  switch (status) {
    case 'compliant': return '#2E7D32';
    case 'moderate': return '#F9A825';
    case 'high-risk': return '#C62828';
    default: return '#6B7C93';
  }
};

export default function Sentinel2LandingMap() {
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);

  // Generate zones once — shared between map and sidebar
  const zones = useMemo(() => generateAllZones(), []);

  const selectedZone = zones.find(z => z.id === selectedZoneId) || null;

  // Aggregate stats
  const totalPlots = zones.reduce((a: number, z: Zone) => a + z.plots.length, 0);
  const totalOccupied = zones.reduce((a: number, z: Zone) => a + z.plots.filter((p: PlotPoly) => p.status === 'occupied').length, 0);
  const totalVacant = zones.reduce((a: number, z: Zone) => a + z.plots.filter((p: PlotPoly) => p.status === 'vacant').length, 0);
  const totalEncroach = zones.reduce((a: number, z: Zone) => a + z.plots.filter((p: PlotPoly) => p.status === 'encroachment').length, 0);
  const totalUnauth = zones.reduce((a: number, z: Zone) => a + z.plots.filter((p: PlotPoly) => p.status === 'unauthorized').length, 0);
  const totalGreen = zones.reduce((a: number, z: Zone) => a + z.plots.filter((p: PlotPoly) => p.status === 'green-belt').length, 0);
  const totalArea = zones.reduce((a: number, z: Zone) => a + z.plots.reduce((s: number, p: PlotPoly) => s + p.areaSqM, 0), 0);
  const avgCompliance = Math.round(zones.reduce((a: number, z: Zone) => a + z.compliance, 0) / zones.length);

  return (
    <section style={{ backgroundColor: '#FFFFFF', borderTop: '1px solid #DDE2E7', borderBottom: '1px solid #DDE2E7' }}>
      <div className="max-w-[1600px] mx-auto px-8 py-16">
        {/* Section Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Satellite className="w-6 h-6" style={{ color: '#0F4C5C' }} />
            <h2 className="text-2xl font-bold" style={{ color: '#1F3A5F' }}>Sentinel-2 Satellite Monitoring</h2>
          </div>
          <p className="text-base" style={{ color: '#6B7C93' }}>
            Near Real-Time Industrial Land Monitoring Using Copernicus Sentinel-2 Data
          </p>
        </div>

        {/* Main Content — Full-width CSIDC GIS Map + Sidebar */}
        <div className="grid grid-cols-12 gap-6">
          {/* GIS Map Panel — CSIDC Style */}
          <div className="col-span-8">
            <div className="bg-white rounded-lg overflow-hidden" style={{ border: '1px solid #DDE2E7' }}>
              <div className="relative" style={{ height: '650px' }}>
                <CSIDCMapView
                  selectedAreaId={selectedZoneId}
                  zones={zones}
                  onSelectArea={(zoneId) => setSelectedZoneId(zoneId)}
                />
              </div>
            </div>
          </div>

          {/* Right Side — Zone Stats from Map Data */}
          <div className="col-span-4 flex flex-col gap-4">
            {/* Aggregate Summary Card */}
            <div className="bg-white rounded-lg overflow-hidden" style={{ border: '1px solid #DDE2E7' }}>
              <div className="px-5 py-3" style={{ borderBottom: '1px solid #DDE2E7', background: 'linear-gradient(135deg, #1a237e 0%, #283593 100%)' }}>
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Land Allotment Summary
                </h3>
                <p className="text-[10px] text-blue-200 mt-0.5">{zones.length} Zones • {totalPlots} Plots Mapped</p>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <div className="text-center p-2.5 rounded-lg" style={{ backgroundColor: '#F4F6F8' }}>
                    <div className="text-lg font-bold" style={{ color: '#1F3A5F' }}>{totalPlots}</div>
                    <div className="text-[10px] font-medium" style={{ color: '#6B7C93' }}>Total Plots</div>
                  </div>
                  <div className="text-center p-2.5 rounded-lg" style={{ backgroundColor: '#FFEBEE' }}>
                    <div className="text-lg font-bold" style={{ color: '#E53935' }}>{totalOccupied}</div>
                    <div className="text-[10px] font-medium" style={{ color: '#C62828' }}>Occupied</div>
                  </div>
                  <div className="text-center p-2.5 rounded-lg" style={{ backgroundColor: '#FCE4EC' }}>
                    <div className="text-lg font-bold" style={{ color: '#F48FB1' }}>{totalVacant}</div>
                    <div className="text-[10px] font-medium" style={{ color: '#AD1457' }}>Vacant</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <div className="text-center p-2.5 rounded-lg" style={{ backgroundColor: '#FBE9E7' }}>
                    <div className="text-lg font-bold" style={{ color: '#B71C1C' }}>{totalEncroach}</div>
                    <div className="text-[10px] font-medium" style={{ color: '#B71C1C' }}>Encroch.</div>
                  </div>
                  <div className="text-center p-2.5 rounded-lg" style={{ backgroundColor: '#FFF8E1' }}>
                    <div className="text-lg font-bold" style={{ color: '#FF8F00' }}>{totalUnauth}</div>
                    <div className="text-[10px] font-medium" style={{ color: '#E65100' }}>Unauthorized</div>
                  </div>
                  <div className="text-center p-2.5 rounded-lg" style={{ backgroundColor: '#E8F5E9' }}>
                    <div className="text-lg font-bold" style={{ color: '#2E7D32' }}>{totalGreen}</div>
                    <div className="text-[10px] font-medium" style={{ color: '#2E7D32' }}>Green Belt</div>
                  </div>
                </div>
                {/* Overall compliance bar */}
                <div className="mb-1.5">
                  <div className="flex justify-between text-[10px] mb-1">
                    <span className="font-semibold" style={{ color: '#2C3E50' }}>Overall Compliance</span>
                    <span className="font-bold" style={{ color: getStatusColor(getComplianceStatus(avgCompliance)) }}>{avgCompliance}%</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: '#E8EDF2' }}>
                    <div className="h-full rounded-full transition-all" style={{ width: `${avgCompliance}%`, backgroundColor: getStatusColor(getComplianceStatus(avgCompliance)) }} />
                  </div>
                </div>
                <div className="text-[10px] text-right" style={{ color: '#6B7C93' }}>
                  Total Area: {(totalArea / 10000).toFixed(1)} ha ({totalArea.toLocaleString()} m²)
                </div>
              </div>
            </div>

            {/* Zone List */}
            <div className="bg-white rounded-lg overflow-hidden flex-1" style={{ border: '1px solid #DDE2E7' }}>
              <div className="px-5 py-3" style={{ borderBottom: '1px solid #DDE2E7', backgroundColor: '#F4F6F8' }}>
                <h3 className="font-semibold text-sm" style={{ color: '#2C3E50' }}>Industrial Zones</h3>
                <p className="text-[10px] mt-0.5" style={{ color: '#6B7C93' }}>Click a zone to fly to it on the map</p>
              </div>

              <div className="p-3 space-y-2.5" style={{ maxHeight: '380px', overflowY: 'auto' }}>
                {zones.map((zone: Zone) => {
                  const occ = zone.plots.filter((p: PlotPoly) => p.status === 'occupied').length;
                  const vac = zone.plots.filter((p: PlotPoly) => p.status === 'vacant').length;
                  const enc = zone.plots.filter((p: PlotPoly) => p.status === 'encroachment').length;
                  const una = zone.plots.filter((p: PlotPoly) => p.status === 'unauthorized').length;
                  const grn = zone.plots.filter((p: PlotPoly) => p.status === 'green-belt').length;
                  const violations = enc + una;
                  const status = getComplianceStatus(zone.compliance);
                  const zoneArea = zone.plots.reduce((s: number, p: PlotPoly) => s + p.areaSqM, 0);
                  const isSelected = selectedZoneId === zone.id;

                  return (
                    <div
                      key={zone.id}
                      onClick={() => setSelectedZoneId(zone.id)}
                      className={`rounded-lg cursor-pointer transition-all ${isSelected ? 'ring-2 shadow-md' : 'hover:shadow-sm'}`}
                      style={{
                        border: `1.5px solid ${isSelected ? getCatColor(zone.cat) : '#DDE2E7'}`,
                        backgroundColor: isSelected ? '#FAFBFC' : '#FFFFFF',
                        ...(isSelected ? { ringColor: getCatColor(zone.cat) } : {}),
                      }}
                    >
                      {/* Zone header */}
                      <div className="px-3.5 py-2.5" style={{ borderBottom: isSelected ? '1px solid #E8EDF2' : 'none' }}>
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 mb-0.5">
                              <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: getCatColor(zone.cat) }} />
                              <h4 className="font-semibold text-xs truncate" style={{ color: '#2C3E50' }}>{zone.name}</h4>
                            </div>
                            <div className="flex items-center gap-2 text-[10px]" style={{ color: '#6B7C93' }}>
                              <span className="flex items-center gap-0.5"><MapPin className="w-2.5 h-2.5" />{zone.district}</span>
                              <span>•</span>
                              <span>{getCatLabel(zone.cat)}</span>
                            </div>
                          </div>
                          <span
                            className="px-2 py-0.5 rounded-full text-[10px] font-bold flex-shrink-0 ml-2"
                            style={{
                              backgroundColor: status === 'compliant' ? '#E8F5E9' : status === 'moderate' ? '#FFF3E0' : '#FFEBEE',
                              color: getStatusColor(status),
                            }}
                          >
                            {zone.compliance}%
                          </span>
                        </div>

                        {/* Mini stats row — always shown */}
                        <div className="flex items-center gap-1.5 mt-2">
                          <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold" style={{ backgroundColor: '#F4F6F8', color: '#2C3E50' }}>{zone.plots.length} plots</span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold" style={{ backgroundColor: '#FFEBEE', color: '#E53935' }}>{occ} occ</span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold" style={{ backgroundColor: '#FCE4EC', color: '#F48FB1' }}>{vac} vac</span>
                          {violations > 0 && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold" style={{ backgroundColor: '#FBE9E7', color: '#B71C1C' }}>
                              <AlertTriangle className="w-2.5 h-2.5 inline mr-0.5 -mt-0.5" />{violations}
                            </span>
                          )}
                          {grn > 0 && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold" style={{ backgroundColor: '#E8F5E9', color: '#2E7D32' }}>{grn} grn</span>
                          )}
                        </div>
                      </div>

                      {/* Expanded details when selected */}
                      {isSelected && (
                        <div className="px-3.5 py-2.5">
                          {/* Compliance bar */}
                          <div className="mb-2.5">
                            <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: '#E8EDF2' }}>
                              <div className="h-full rounded-full" style={{ width: `${zone.compliance}%`, backgroundColor: getStatusColor(status) }} />
                            </div>
                          </div>

                          {/* Detailed breakdown */}
                          <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                            <div className="flex justify-between p-1.5 rounded" style={{ backgroundColor: '#F4F6F8' }}>
                              <span style={{ color: '#6B7C93' }}>Total Plots</span>
                              <span className="font-bold" style={{ color: '#2C3E50' }}>{zone.plots.length}</span>
                            </div>
                            <div className="flex justify-between p-1.5 rounded" style={{ backgroundColor: '#FFEBEE' }}>
                              <span style={{ color: '#C62828' }}>Occupied</span>
                              <span className="font-bold" style={{ color: '#E53935' }}>{occ}</span>
                            </div>
                            <div className="flex justify-between p-1.5 rounded" style={{ backgroundColor: '#FCE4EC' }}>
                              <span style={{ color: '#AD1457' }}>Vacant</span>
                              <span className="font-bold" style={{ color: '#F48FB1' }}>{vac}</span>
                            </div>
                            <div className="flex justify-between p-1.5 rounded" style={{ backgroundColor: '#FBE9E7' }}>
                              <span style={{ color: '#B71C1C' }}>Encroach.</span>
                              <span className="font-bold" style={{ color: '#B71C1C' }}>{enc}</span>
                            </div>
                            <div className="flex justify-between p-1.5 rounded" style={{ backgroundColor: '#FFF8E1' }}>
                              <span style={{ color: '#E65100' }}>Unauthorized</span>
                              <span className="font-bold" style={{ color: '#FF8F00' }}>{una}</span>
                            </div>
                            <div className="flex justify-between p-1.5 rounded" style={{ backgroundColor: '#E8F5E9' }}>
                              <span style={{ color: '#2E7D32' }}>Green Belt</span>
                              <span className="font-bold" style={{ color: '#2E7D32' }}>{grn}</span>
                            </div>
                          </div>

                          <div className="mt-2 text-[10px] flex justify-between" style={{ color: '#6B7C93' }}>
                            <span>Area: {(zoneArea / 10000).toFixed(2)} ha</span>
                            <span>{zoneArea.toLocaleString()} m²</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-4 gap-6 mt-12">
          {[
            {
              icon: Satellite,
              title: 'Sentinel-2 Integration',
              description: '10m resolution satellite imagery for precise monitoring',
              color: '#0F4C5C'
            },
            {
              icon: Layers,
              title: 'Multi-Spectral Analysis',
              description: 'RGB, NDVI, False Color Infrared band selection',
              color: '#1F3A5F'
            },
            {
              icon: AlertTriangle,
              title: 'Automated Detection',
              description: 'AI-powered encroachment and change detection',
              color: '#F9A825'
            },
            {
              icon: MapPin,
              title: 'Boundary Verification',
              description: 'Real-time comparison with approved plot boundaries',
              color: '#2E7D32'
            }
          ].map((feature, index) => (
            <div key={index} className="text-center p-6">
              <div 
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: `${feature.color}15` }}
              >
                <feature.icon className="w-8 h-8" style={{ color: feature.color }} />
              </div>
              <h4 className="font-semibold mb-2" style={{ color: '#2C3E50' }}>{feature.title}</h4>
              <p className="text-sm" style={{ color: '#6B7C93' }}>{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
