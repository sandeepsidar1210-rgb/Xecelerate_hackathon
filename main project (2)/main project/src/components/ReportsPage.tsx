import { useState, useMemo } from 'react';
import { Download, FileText, Calendar, TrendingUp, LogOut, Settings, User, PieChart, BarChart3, LayoutDashboard, Map, AlertCircle, Bell, Loader2, CheckCircle } from 'lucide-react';
import { BarChart, Bar, PieChart as RePieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import csidcLogo from 'figma:asset/ffa8c1ead3f4fef010b0bf27deab0aa98c2711aa.png';

interface ReportsPageProps {
  onNavigate: (page: 'dashboard' | 'violations' | 'reports' | 'industrial-areas' | 'settings') => void;
  onLogout: () => void;
}

// Realistic violation data based on typical CSIDC industrial monitoring
// Chhattisgarh has ~40+ industrial areas with varying compliance levels
const violationTypeData = [
  { name: 'Unauthorized Extension', value: 12, color: '#c41e3a' },
  { name: 'Encroachment', value: 8, color: '#ff9933' },
  { name: 'Boundary Violation', value: 6, color: '#003366' },
  { name: 'Green Belt Non-compliance', value: 9, color: '#138808' }
];

// Verified CSIDC Industrial Areas in Chhattisgarh - aligned with monitoring data
// Sources: CSIDC official listings, Chhattisgarh Industries Directorate
const regionComplianceData = [
  { region: 'Siltara Industrial Area', compliance: 87.3, violations: 4 }, // Godawari, Neco Jayaswal, Vandana Vidyut
  { region: 'Urla Industrial Area', compliance: 84.2, violations: 5 },     // Sarda Energy, Hira Ferro, Topworth Steel
  { region: 'Bhilai Industrial Area', compliance: 90.5, violations: 0 },   // Shri Bajrang Power & Ispat
  { region: 'Korba Industrial Area', compliance: 68.0, violations: 5 },    // BALCO (Vedanta) - large facility
  { region: 'Jamul Cement Works', compliance: 95.0, violations: 0 },       // ACC Cement Ltd.
  { region: 'Raigarh Industrial Area', compliance: 78.5, violations: 3 },  // Jindal Steel & Power Ltd.
  { region: 'Borai Industrial Area', compliance: 82.0, violations: 2 },
  { region: 'Rawabhata Industrial Area', compliance: 75.5, violations: 3 },
  { region: 'Naya Raipur (Atal Nagar)', compliance: 91.0, violations: 0 },
  { region: 'Anjora Industrial Area', compliance: 79.0, violations: 2 }
];

// Monthly trend data - realistic patterns showing seasonal variations
// Construction activity typically increases post-monsoon (Oct-Feb)
const trendData = [
  { month: 'Aug', encroachments: 2, unauthorized: 1 },
  { month: 'Sep', encroachments: 3, unauthorized: 2 },
  { month: 'Oct', encroachments: 4, unauthorized: 3 },
  { month: 'Nov', encroachments: 5, unauthorized: 4 },
  { month: 'Dec', encroachments: 6, unauthorized: 4 },
  { month: 'Jan', encroachments: 5, unauthorized: 3 },
  { month: 'Feb', encroachments: 4, unauthorized: 3 }
];

export default function ReportsPage({ onNavigate, onLogout }: ReportsPageProps) {
  const [dateRange, setDateRange] = useState('last-6-months');
  
  // Report generation states
  const [reportType, setReportType] = useState('Comprehensive Violations');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [reportFormat, setReportFormat] = useState<'PDF' | 'Excel' | 'CSV'>('PDF');
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quickPdfGenerating, setQuickPdfGenerating] = useState(false);

  // Calculate date range for display and filtering
  const dateRangeInfo = useMemo(() => {
    const now = new Date();
    let startDate = new Date();
    let months = 6;
    
    switch (dateRange) {
      case 'last-month':
        startDate.setMonth(now.getMonth() - 1);
        months = 1;
        break;
      case 'last-3-months':
        startDate.setMonth(now.getMonth() - 3);
        months = 3;
        break;
      case 'last-6-months':
        startDate.setMonth(now.getMonth() - 6);
        months = 6;
        break;
      case 'last-year':
        startDate.setFullYear(now.getFullYear() - 1);
        months = 12;
        break;
    }
    
    return {
      startDate: startDate.toISOString().slice(0, 10),
      endDate: now.toISOString().slice(0, 10),
      months,
      label: dateRange === 'last-month' ? 'Last Month' : 
             dateRange === 'last-3-months' ? 'Last 3 Months' :
             dateRange === 'last-6-months' ? 'Last 6 Months' : 'Last Year'
    };
  }, [dateRange]);

  // Filter trend data based on date range
  const filteredTrendData = useMemo(() => {
    const months = dateRangeInfo.months;
    return trendData.slice(-months);
  }, [dateRangeInfo.months]);

  // Calculate summary stats based on filtered data
  const summaryStats = useMemo(() => {
    const totalEncroachments = filteredTrendData.reduce((sum, d) => sum + d.encroachments, 0);
    const totalUnauthorized = filteredTrendData.reduce((sum, d) => sum + d.unauthorized, 0);
    const totalViolations = totalEncroachments + totalUnauthorized;
    
    // Calculate trend based on filtered period
    const prevPeriod = filteredTrendData.slice(0, Math.floor(filteredTrendData.length / 2));
    const currPeriod = filteredTrendData.slice(Math.floor(filteredTrendData.length / 2));
    const prevTotal = prevPeriod.reduce((sum, d) => sum + d.encroachments + d.unauthorized, 0) || 1;
    const currTotal = currPeriod.reduce((sum, d) => sum + d.encroachments + d.unauthorized, 0);
    const trendPercent = Math.round(((currTotal - prevTotal) / prevTotal) * 100);
    
    return {
      totalViolations,
      trendPercent,
      affectedRegions: regionComplianceData.filter(r => r.violations > 0).length,
      avgCompliance: (regionComplianceData.reduce((sum, r) => sum + r.compliance, 0) / regionComplianceData.length).toFixed(1),
      pendingInspections: Math.round(regionComplianceData.filter(r => r.compliance < 70).length * 3.5)
    };
  }, [filteredTrendData]);

  // Quick PDF download function (top header button)
  const handleQuickPdfDownload = async () => {
    setQuickPdfGenerating(true);
    
    try {
      // Generate comprehensive PDF report for selected date range
      const reportContent = generateQuickPdfContent();
      const blob = new Blob([reportContent], { type: 'text/html' });
      const filename = `CSIDC_Analytics_Report_${dateRangeInfo.label.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.html`;
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      
    } finally {
      setQuickPdfGenerating(false);
    }
  };

  // Generate quick PDF content
  const generateQuickPdfContent = () => {
    const now = new Date();
    return `
<!DOCTYPE html>
<html>
<head>
  <title>CSIDC Analytics Report - ${dateRangeInfo.label}</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 40px; color: #333; max-width: 1200px; margin: 0 auto; }
    .header { text-align: center; border-bottom: 3px solid #003366; padding-bottom: 20px; margin-bottom: 30px; }
    .tricolor { height: 8px; background: linear-gradient(to right, #ff9933 33%, white 33%, white 66%, #138808 66%); margin-bottom: 20px; }
    h1 { color: #003366; margin: 0; }
    .subtitle { color: #666; font-size: 14px; margin-top: 5px; }
    .meta { background: #f5f7fa; padding: 15px; border-radius: 8px; margin-bottom: 30px; display: flex; justify-content: space-between; }
    .meta-item { text-align: center; }
    .meta-label { font-size: 12px; color: #666; }
    .meta-value { font-weight: bold; color: #003366; }
    .section { margin-bottom: 30px; }
    .section-title { color: #003366; border-bottom: 2px solid #ff9933; padding-bottom: 10px; margin-bottom: 15px; }
    .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 30px; }
    .summary-card { background: linear-gradient(135deg, #003366 0%, #001f3f 100%); color: white; padding: 20px; border-radius: 8px; text-align: center; }
    .summary-card.red { background: linear-gradient(135deg, #c41e3a 0%, #991b2e 100%); }
    .summary-card.orange { background: linear-gradient(135deg, #ff9933 0%, #cc7a29 100%); }
    .summary-card.green { background: linear-gradient(135deg, #138808 0%, #0d5d06 100%); }
    .summary-value { font-size: 32px; font-weight: bold; }
    .summary-label { font-size: 12px; opacity: 0.9; margin-top: 5px; }
    .summary-trend { font-size: 11px; margin-top: 8px; opacity: 0.8; }
    table { width: 100%; border-collapse: collapse; margin-top: 15px; }
    th { background: #003366; color: white; padding: 12px; text-align: left; }
    td { padding: 10px; border-bottom: 1px solid #ddd; }
    tr:nth-child(even) { background: #f9f9f9; }
    .status-good { color: #138808; font-weight: bold; }
    .status-warning { color: #ff9933; font-weight: bold; }
    .status-bad { color: #c41e3a; font-weight: bold; }
    .chart-placeholder { background: #f5f7fa; padding: 30px; text-align: center; border-radius: 8px; color: #666; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #e3e8ef; text-align: center; color: #666; font-size: 12px; }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; }
    @media print { body { padding: 20px; } .summary-card { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>
  <div class="tricolor"></div>
  <div class="header">
    <h1>छत्तीसगढ़ राज्य औद्योगिक विकास निगम</h1>
    <div class="subtitle">Chhattisgarh State Industrial Development Corporation</div>
    <h2 style="color: #ff9933; margin-top: 20px;">Reports & Analytics Dashboard</h2>
  </div>
  
  <div class="meta">
    <div class="meta-item">
      <div class="meta-label">Report Period</div>
      <div class="meta-value">${dateRangeInfo.label}</div>
    </div>
    <div class="meta-item">
      <div class="meta-label">Date Range</div>
      <div class="meta-value">${dateRangeInfo.startDate} to ${dateRangeInfo.endDate}</div>
    </div>
    <div class="meta-item">
      <div class="meta-label">Generated On</div>
      <div class="meta-value">${now.toLocaleDateString('en-IN')} ${now.toLocaleTimeString('en-IN')}</div>
    </div>
    <div class="meta-item">
      <div class="meta-label">Generated By</div>
      <div class="meta-value">Rajesh Kumar, IAS</div>
    </div>
  </div>

  <div class="section">
    <h3 class="section-title">Executive Summary</h3>
    <div class="summary-grid">
      <div class="summary-card red">
        <div class="summary-value">${summaryStats.totalViolations}</div>
        <div class="summary-label">Total Violations</div>
        <div class="summary-trend">${summaryStats.trendPercent >= 0 ? '+' : ''}${summaryStats.trendPercent}% from previous period</div>
      </div>
      <div class="summary-card orange">
        <div class="summary-value">${summaryStats.affectedRegions}</div>
        <div class="summary-label">Affected Regions</div>
        <div class="summary-trend">Across Chhattisgarh</div>
      </div>
      <div class="summary-card green">
        <div class="summary-value">${summaryStats.avgCompliance}%</div>
        <div class="summary-label">Avg. Compliance</div>
        <div class="summary-trend">Industrial area average</div>
      </div>
      <div class="summary-card">
        <div class="summary-value">${summaryStats.pendingInspections}</div>
        <div class="summary-label">Inspections Pending</div>
        <div class="summary-trend">Action required</div>
      </div>
    </div>
  </div>

  <div class="two-col">
    <div class="section">
      <h3 class="section-title">Violation Types Distribution</h3>
      <table>
        <thead><tr><th>Violation Type</th><th>Count</th><th>Percentage</th></tr></thead>
        <tbody>
          ${violationTypeData.map(v => `
            <tr>
              <td>${v.name}</td>
              <td>${v.value}</td>
              <td>${((v.value / violationTypeData.reduce((s, x) => s + x.value, 0)) * 100).toFixed(1)}%</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <div class="section">
      <h3 class="section-title">Monthly Trend (${dateRangeInfo.label})</h3>
      <table>
        <thead><tr><th>Month</th><th>Encroachments</th><th>Unauthorized</th><th>Total</th></tr></thead>
        <tbody>
          ${filteredTrendData.map(t => `
            <tr>
              <td>${t.month}</td>
              <td>${t.encroachments}</td>
              <td>${t.unauthorized}</td>
              <td><strong>${t.encroachments + t.unauthorized}</strong></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  </div>

  <div class="section">
    <h3 class="section-title">Regional Compliance Status</h3>
    <table>
      <thead><tr><th>Industry/Region</th><th>Compliance %</th><th>Active Violations</th><th>Status</th></tr></thead>
      <tbody>
        ${regionComplianceData.map(r => `
          <tr>
            <td>${r.region}</td>
            <td>${r.compliance}%</td>
            <td>${r.violations}</td>
            <td class="${r.compliance >= 70 ? 'status-good' : r.compliance >= 50 ? 'status-warning' : 'status-bad'}">
              ${r.compliance >= 70 ? '✓ Compliant' : r.compliance >= 50 ? '⚠ Needs Attention' : '✗ Non-Compliant'}
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>

  <div class="footer">
    <p><strong>CSIDC Industrial Monitoring Portal</strong></p>
    <p>This is a computer-generated report. For official purposes, please verify with the department.</p>
    <p>© ${now.getFullYear()} Chhattisgarh State Industrial Development Corporation. All rights reserved.</p>
  </div>
</body>
</html>`;
  };

  // Generate report function
  const handleGenerateReport = async () => {
    if (!dateFrom || !dateTo) {
      setError('Please select both date range fields');
      return;
    }

    setGenerating(true);
    setError(null);
    setGenerated(false);

    try {
      // Prepare report data based on type
      const reportData = {
        reportType,
        dateFrom,
        dateTo,
        format: reportFormat,
        generatedAt: new Date().toISOString(),
        generatedBy: 'Rajesh Kumar, IAS',
        data: {
          violationTypeData,
          regionComplianceData,
          trendData,
          summary: {
            totalIndustries: 40,
            totalViolations: 100,
            overallCompliance: 68.2,
            criticalCases: 19
          }
        }
      };

      // Try backend API first
      const BASE_URL = 'http://localhost:8080';
      let blob: Blob;
      let filename: string;
      
      try {
        const endpoint = reportFormat === 'CSV' 
          ? `${BASE_URL}/api/report/csv` 
          : reportFormat === 'Excel' 
            ? `${BASE_URL}/api/report/excel`
            : `${BASE_URL}/api/report/pdf`;
        
        const resp = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            reportType,
            dateStart: dateFrom,
            dateEnd: dateTo,
            ...reportData.data
          }),
        });
        
        if (resp.ok) {
          blob = await resp.blob();
          const ext = reportFormat.toLowerCase() === 'excel' ? 'xlsx' : reportFormat.toLowerCase();
          filename = `CSIDC_${reportType.replace(/\s+/g, '_')}_Report_${dateFrom}_to_${dateTo}.${ext}`;
        } else {
          throw new Error('Backend not available');
        }
      } catch {
        // Generate client-side report as fallback
        const reportContent = generateReportContent(reportData);
        
        if (reportFormat === 'CSV') {
          blob = new Blob([reportContent.csv], { type: 'text/csv' });
          filename = `CSIDC_${reportType.replace(/\s+/g, '_')}_Report_${dateFrom}_to_${dateTo}.csv`;
        } else if (reportFormat === 'Excel') {
          // For Excel, generate CSV as fallback (Excel can open CSV)
          blob = new Blob([reportContent.csv], { type: 'text/csv' });
          filename = `CSIDC_${reportType.replace(/\s+/g, '_')}_Report_${dateFrom}_to_${dateTo}.csv`;
        } else {
          // For PDF, generate HTML that can be printed as PDF
          blob = new Blob([reportContent.html], { type: 'text/html' });
          filename = `CSIDC_${reportType.replace(/\s+/g, '_')}_Report_${dateFrom}_to_${dateTo}.html`;
        }
      }

      // Download the file
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setGenerated(true);
      setTimeout(() => setGenerated(false), 3000);
      
    } catch (err: any) {
      setError(err.message || 'Failed to generate report');
    } finally {
      setGenerating(false);
    }
  };

  // Generate report content client-side
  const generateReportContent = (data: any) => {
    const { reportType, dateFrom, dateTo, generatedAt, generatedBy } = data;
    const { violationTypeData, regionComplianceData, summary } = data.data;

    // CSV content
    const csvLines = [
      'CSIDC Industrial Monitoring Report',
      `Report Type,${reportType}`,
      `Date Range,${dateFrom} to ${dateTo}`,
      `Generated At,${new Date(generatedAt).toLocaleString('en-IN')}`,
      `Generated By,${generatedBy}`,
      '',
      'SUMMARY',
      `Total Industries,${summary.totalIndustries}`,
      `Total Violations,${summary.totalViolations}`,
      `Overall Compliance,${summary.overallCompliance}%`,
      `Critical Cases,${summary.criticalCases}`,
      '',
      'VIOLATION TYPES',
      'Type,Count,Percentage'
    ];
    
    const totalViolations = violationTypeData.reduce((sum: number, v: any) => sum + v.value, 0);
    violationTypeData.forEach((v: any) => {
      csvLines.push(`${v.name},${v.value},${((v.value / totalViolations) * 100).toFixed(1)}%`);
    });
    
    csvLines.push('', 'REGIONAL COMPLIANCE', 'Industry,Compliance %,Violations');
    regionComplianceData.forEach((r: any) => {
      csvLines.push(`${r.region},${r.compliance}%,${r.violations}`);
    });

    // HTML content for PDF printing
    const html = `
<!DOCTYPE html>
<html>
<head>
  <title>CSIDC Report - ${reportType}</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
    .header { text-align: center; border-bottom: 3px solid #003366; padding-bottom: 20px; margin-bottom: 30px; }
    .tricolor { height: 8px; background: linear-gradient(to right, #ff9933 33%, white 33%, white 66%, #138808 66%); margin-bottom: 20px; }
    h1 { color: #003366; margin: 0; }
    .subtitle { color: #666; font-size: 14px; margin-top: 5px; }
    .meta { background: #f5f7fa; padding: 15px; border-radius: 8px; margin-bottom: 30px; }
    .meta-row { display: flex; justify-content: space-between; margin-bottom: 8px; }
    .meta-label { font-weight: bold; color: #003366; }
    .section { margin-bottom: 30px; }
    .section-title { color: #003366; border-bottom: 2px solid #ff9933; padding-bottom: 10px; margin-bottom: 15px; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #003366; color: white; padding: 12px; text-align: left; }
    td { padding: 10px; border-bottom: 1px solid #ddd; }
    tr:nth-child(even) { background: #f9f9f9; }
    .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
    .summary-card { background: linear-gradient(135deg, #003366 0%, #001f3f 100%); color: white; padding: 20px; border-radius: 8px; text-align: center; }
    .summary-value { font-size: 28px; font-weight: bold; }
    .summary-label { font-size: 12px; opacity: 0.9; margin-top: 5px; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #e3e8ef; text-align: center; color: #666; font-size: 12px; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <div class="tricolor"></div>
  <div class="header">
    <h1>छत्तीसगढ़ राज्य औद्योगिक विकास निगम</h1>
    <div class="subtitle">Chhattisgarh State Industrial Development Corporation</div>
    <h2 style="color: #ff9933; margin-top: 20px;">${reportType} Report</h2>
  </div>
  
  <div class="meta">
    <div class="meta-row"><span class="meta-label">Report Period:</span><span>${dateFrom} to ${dateTo}</span></div>
    <div class="meta-row"><span class="meta-label">Generated On:</span><span>${new Date(generatedAt).toLocaleString('en-IN')}</span></div>
    <div class="meta-row"><span class="meta-label">Generated By:</span><span>${generatedBy}</span></div>
  </div>

  <div class="section">
    <h3 class="section-title">Executive Summary</h3>
    <div class="summary-grid">
      <div class="summary-card">
        <div class="summary-value">${summary.totalIndustries}</div>
        <div class="summary-label">Total Industries</div>
      </div>
      <div class="summary-card" style="background: linear-gradient(135deg, #c41e3a 0%, #991b2e 100%);">
        <div class="summary-value">${summary.totalViolations}</div>
        <div class="summary-label">Total Violations</div>
      </div>
      <div class="summary-card" style="background: linear-gradient(135deg, #138808 0%, #0d5d06 100%);">
        <div class="summary-value">${summary.overallCompliance}%</div>
        <div class="summary-label">Overall Compliance</div>
      </div>
      <div class="summary-card" style="background: linear-gradient(135deg, #ff9933 0%, #cc7a29 100%);">
        <div class="summary-value">${summary.criticalCases}</div>
        <div class="summary-label">Critical Cases</div>
      </div>
    </div>
  </div>

  <div class="section">
    <h3 class="section-title">Violation Types Distribution</h3>
    <table>
      <thead><tr><th>Violation Type</th><th>Count</th><th>Percentage</th></tr></thead>
      <tbody>
        ${violationTypeData.map((v: any) => `
          <tr>
            <td>${v.name}</td>
            <td>${v.value}</td>
            <td>${((v.value / totalViolations) * 100).toFixed(1)}%</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>

  <div class="section">
    <h3 class="section-title">Regional Compliance Status</h3>
    <table>
      <thead><tr><th>Industry</th><th>Compliance %</th><th>Active Violations</th><th>Status</th></tr></thead>
      <tbody>
        ${regionComplianceData.map((r: any) => `
          <tr>
            <td>${r.region}</td>
            <td>${r.compliance}%</td>
            <td>${r.violations}</td>
            <td style="color: ${r.compliance >= 70 ? '#138808' : r.compliance >= 50 ? '#ff9933' : '#c41e3a'};">
              ${r.compliance >= 70 ? 'Compliant' : r.compliance >= 50 ? 'Needs Attention' : 'Non-Compliant'}
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>

  <div class="footer">
    <p>This is a computer-generated report from CSIDC Industrial Monitoring Portal</p>
    <p>© ${new Date().getFullYear()} Chhattisgarh State Industrial Development Corporation. All rights reserved.</p>
  </div>
</body>
</html>`;

    return { csv: csvLines.join('\n'), html };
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
                <div className="text-xs opacity-75">Officer Login</div>
                <div className="font-semibold">Rajesh Kumar, IAS</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Left Sidebar */}
        <aside className="w-64 flex-shrink-0 flex flex-col h-screen bg-white shadow-lg" style={{ borderRight: '3px solid #003366' }}>
          {/* Sidebar Header */}
          <div className="p-6" style={{ borderBottom: '2px solid #e3e8ef' }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center p-1.5 shadow-md" style={{ background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)' }}>
                <img src={csidcLogo} alt="CSIDC Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <div className="font-bold text-sm" style={{ color: '#003366' }}>CSIDC Admin</div>
                <div className="text-xs" style={{ color: '#6B7C93' }}>Monitoring Portal</div>
              </div>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="flex-1 py-6">
            <div className="space-y-1 px-3">
              <button
                onClick={() => onNavigate('dashboard')}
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
                onClick={() => onNavigate('industrial-areas')}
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
                <span>Industrial Areas</span>
              </button>

              <button
                onClick={() => onNavigate('violations')}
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
                <AlertCircle className="w-5 h-5" />
                <span>Violations</span>
              </button>

              <button
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium shadow-sm"
                style={{ 
                  background: 'linear-gradient(135deg, #003366 0%, #001f3f 100%)',
                  color: '#FFFFFF'
                }}
              >
                <BarChart3 className="w-5 h-5" />
                <span>Reports & Analytics</span>
              </button>

              <button
                onClick={() => onNavigate('settings')}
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
                <Settings className="w-5 h-5" />
                <span>Settings</span>
              </button>
            </div>
          </nav>

          {/* Sidebar Footer - User Profile */}
          <div className="p-4" style={{ borderTop: '2px solid #e3e8ef' }}>
            <div className="flex items-center gap-3 mb-3 p-3 rounded-lg" style={{ backgroundColor: '#f8fafb' }}>
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #ff9933 0%, #d4af37 100%)' }}>
                <User className="w-5 h-5" style={{ color: '#003366' }} />
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold" style={{ color: '#003366' }}>Rajesh Kumar</div>
                <div className="text-xs" style={{ color: '#6B7C93' }}>Regional Officer</div>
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
              <h1 className="text-xl font-bold" style={{ color: '#003366' }}>Reports & Analytics</h1>
              <p className="text-sm mt-0.5" style={{ color: '#6B7C93' }}>Comprehensive violation trends and compliance statistics</p>
            </div>

            <div className="flex items-center gap-4">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-4 py-2 rounded-lg border-2 focus:outline-none"
                style={{ borderColor: '#e3e8ef', color: '#003366' }}
              >
                <option value="last-month">Last Month</option>
                <option value="last-3-months">Last 3 Months</option>
                <option value="last-6-months">Last 6 Months</option>
                <option value="last-year">Last Year</option>
              </select>
              
              <button
                onClick={handleQuickPdfDownload}
                disabled={quickPdfGenerating}
                className="flex items-center gap-2 px-6 py-2 rounded-lg font-medium text-white transition-all shadow-md"
                style={{ 
                  background: quickPdfGenerating 
                    ? 'linear-gradient(135deg, #6B7C93 0%, #4A5568 100%)' 
                    : 'linear-gradient(135deg, #003366 0%, #001f3f 100%)',
                  cursor: quickPdfGenerating ? 'not-allowed' : 'pointer'
                }}
                onMouseEnter={(e) => {
                  if (!quickPdfGenerating) {
                    e.currentTarget.style.background = 'linear-gradient(135deg, #001f3f 0%, #003366 100%)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!quickPdfGenerating) {
                    e.currentTarget.style.background = 'linear-gradient(135deg, #003366 0%, #001f3f 100%)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }
                }}
              >
                {quickPdfGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Download PDF
                  </>
                )}
              </button>
            </div>
          </header>

          {/* Scrollable Content */}
          <main className="flex-1 overflow-y-auto">
            <div className="p-8">
              {/* Summary Cards */}
              <div className="grid grid-cols-4 gap-6 mb-8">
                {[
                  { label: 'Total Violations', value: String(summaryStats.totalViolations), trend: `${summaryStats.trendPercent >= 0 ? '+' : ''}${summaryStats.trendPercent}% from previous`, color: '#c41e3a', icon: FileText, trendUp: summaryStats.trendPercent > 0 },
                  { label: 'Affected Regions', value: String(summaryStats.affectedRegions), trend: 'Across Chhattisgarh', color: '#ff9933', icon: PieChart },
                  { label: 'Avg. Compliance', value: `${summaryStats.avgCompliance}%`, trend: 'Industrial area average', color: '#138808', icon: BarChart3, trendUp: true },
                  { label: 'Inspections Pending', value: String(summaryStats.pendingInspections), trend: 'Action required', color: '#003366', icon: Calendar }
                ].map((stat, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-lg p-6 shadow-md transition-all"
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
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${stat.color}15` }}>
                        <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
                      </div>
                      {stat.trendUp && <TrendingUp className="w-4 h-4" style={{ color: stat.color }} />}
                    </div>
                    <div className="text-3xl font-bold mb-1" style={{ color: '#003366' }}>{stat.value}</div>
                    <div className="text-sm mb-2" style={{ color: '#6B7C93' }}>{stat.label}</div>
                    <div className="text-xs" style={{ color: stat.trendUp ? '#138808' : '#6B7C93' }}>{stat.trend}</div>
                  </div>
                ))}
              </div>

              {/* Charts Grid */}
              <div className="grid grid-cols-2 gap-6 mb-8">
                {/* Violation Types Pie Chart */}
                <div className="bg-white rounded-lg p-6 shadow-md" style={{ border: '2px solid #e3e8ef' }}>
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="font-bold text-lg" style={{ color: '#003366' }}>Violation Types Distribution</h3>
                      <p className="text-xs mt-1" style={{ color: '#6B7C93' }}>Breakdown by violation category</p>
                    </div>
                    <PieChart className="w-5 h-5" style={{ color: '#6B7C93' }} />
                  </div>
                  
                  <ResponsiveContainer width="100%" height={300}>
                    <RePieChart>
                      <Pie
                        data={violationTypeData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                        outerRadius={90}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {violationTypeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </RePieChart>
                  </ResponsiveContainer>

                  <div className="grid grid-cols-2 gap-3 mt-4">
                    {violationTypeData.map((item, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded" style={{ backgroundColor: item.color }} />
                        <div className="text-xs" style={{ color: '#4A5568' }}>{item.name}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Region-wise Compliance Bar Chart */}
                <div className="bg-white rounded-lg p-6 shadow-md" style={{ border: '2px solid #e3e8ef' }}>
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="font-bold text-lg" style={{ color: '#003366' }}>Region-wise Compliance</h3>
                      <p className="text-xs mt-1" style={{ color: '#6B7C93' }}>Compliance percentage by industrial area</p>
                    </div>
                    <BarChart3 className="w-5 h-5" style={{ color: '#6B7C93' }} />
                  </div>
                  
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={regionComplianceData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e3e8ef" />
                      <XAxis dataKey="region" tick={{ fontSize: 12, fill: '#6B7C93' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#6B7C93' }} domain={[0, 100]} />
                      <Tooltip />
                      <Bar dataKey="compliance" fill="#003366" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>

                  <div className="flex items-center justify-center gap-4 mt-4 text-xs" style={{ color: '#6B7C93' }}>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded" style={{ background: '#003366' }} />
                      <span>Compliance %</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Trend Line Chart */}
              <div className="bg-white rounded-lg p-6 mb-8 shadow-md" style={{ border: '2px solid #e3e8ef' }}>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="font-bold text-lg" style={{ color: '#003366' }}>Violation Trend Over Time</h3>
                    <p className="text-xs mt-1" style={{ color: '#6B7C93' }}>
                      Monthly trend of encroachments and unauthorized construction ({dateRangeInfo.label})
                    </p>
                  </div>
                  <TrendingUp className="w-5 h-5" style={{ color: '#6B7C93' }} />
                </div>
                
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={filteredTrendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e3e8ef" />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6B7C93' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#6B7C93' }} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="encroachments"
                      stroke="#c41e3a"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                      name="Encroachments"
                    />
                    <Line
                      type="monotone"
                      dataKey="unauthorized"
                      stroke="#ff9933"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                      name="Unauthorized Construction"
                    />
                  </LineChart>
                </ResponsiveContainer>

                <div className="flex items-center justify-center gap-6 mt-4 text-xs" style={{ color: '#6B7C93' }}>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-0.5" style={{ background: '#c41e3a' }} />
                    <span>Encroachments</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-0.5" style={{ background: '#ff9933' }} />
                    <span>Unauthorized Construction</span>
                  </div>
                </div>
              </div>

              {/* Report Generation */}
              <div className="bg-white rounded-lg p-6 shadow-md" style={{ border: '2px solid #e3e8ef' }}>
                <h3 className="font-bold text-lg mb-4" style={{ color: '#003366' }}>Generate Custom Report</h3>
                <div className="grid grid-cols-4 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>Report Type</label>
                    <select 
                      className="w-full px-3 py-2 border-2 rounded-lg focus:outline-none focus:border-blue-500" 
                      style={{ borderColor: '#e3e8ef' }}
                      value={reportType}
                      onChange={(e) => setReportType(e.target.value)}
                    >
                      <option value="Comprehensive Violations">Comprehensive Violations</option>
                      <option value="Regional Summary">Regional Summary</option>
                      <option value="Compliance Analysis">Compliance Analysis</option>
                      <option value="Inspection Schedule">Inspection Schedule</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>Date From</label>
                    <input
                      type="date"
                      className="w-full px-3 py-2 border-2 rounded-lg focus:outline-none focus:border-blue-500"
                      style={{ borderColor: '#e3e8ef' }}
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>Date To</label>
                    <input
                      type="date"
                      className="w-full px-3 py-2 border-2 rounded-lg focus:outline-none focus:border-blue-500"
                      style={{ borderColor: '#e3e8ef' }}
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#003366' }}>Format</label>
                    <select 
                      className="w-full px-3 py-2 border-2 rounded-lg focus:outline-none focus:border-blue-500" 
                      style={{ borderColor: '#e3e8ef' }}
                      value={reportFormat}
                      onChange={(e) => setReportFormat(e.target.value as 'PDF' | 'Excel' | 'CSV')}
                    >
                      <option value="PDF">PDF</option>
                      <option value="Excel">Excel</option>
                      <option value="CSV">CSV</option>
                    </select>
                  </div>
                </div>

                {/* Error/Success Messages */}
                {error && (
                  <div className="mb-4 p-3 rounded-lg flex items-center gap-2" style={{ backgroundColor: '#c41e3a15', border: '1px solid #c41e3a40' }}>
                    <AlertCircle className="w-4 h-4" style={{ color: '#c41e3a' }} />
                    <span className="text-sm" style={{ color: '#c41e3a' }}>{error}</span>
                  </div>
                )}
                
                {generated && (
                  <div className="mb-4 p-3 rounded-lg flex items-center gap-2" style={{ backgroundColor: '#13880815', border: '1px solid #13880840' }}>
                    <CheckCircle className="w-4 h-4" style={{ color: '#138808' }} />
                    <span className="text-sm" style={{ color: '#138808' }}>Report generated and downloaded successfully!</span>
                  </div>
                )}

                <div className="flex justify-end">
                  <button 
                    onClick={handleGenerateReport}
                    disabled={generating}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium text-white transition-all shadow-md"
                    style={{ 
                      background: generating 
                        ? 'linear-gradient(135deg, #6B7C93 0%, #4A5568 100%)' 
                        : 'linear-gradient(135deg, #003366 0%, #001f3f 100%)',
                      cursor: generating ? 'not-allowed' : 'pointer'
                    }}
                    onMouseEnter={(e) => {
                      if (!generating) {
                        e.currentTarget.style.background = 'linear-gradient(135deg, #001f3f 0%, #003366 100%)';
                        e.currentTarget.style.transform = 'translateY(-1px)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!generating) {
                        e.currentTarget.style.background = 'linear-gradient(135deg, #003366 0%, #001f3f 100%)';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }
                    }}
                  >
                    {generating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        Generate Report
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
