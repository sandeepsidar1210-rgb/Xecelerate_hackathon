# GOVERNMENT INDUSTRIAL LAND MONITORING PORTAL
## Comprehensive Project Report

---

## EXECUTIVE SUMMARY

The Government Industrial Land Monitoring Portal is a sophisticated geospatial intelligence system designed for automated surveillance, compliance monitoring, and enforcement of land-use regulations across industrial areas in Chhattisgarh, India. The platform leverages cutting-edge satellite imagery analysis, geospatial information systems (GIS), and advanced data processing techniques to detect unauthorized encroachments, boundary violations, and construction irregularities in real-time, providing government agencies with actionable intelligence for governance and regulatory enforcement.

---

## 1. SYSTEM DESIGN

### 1.1 Architectural Overview

The platform employs a **three-tier distributed architecture** optimized for scalability, reliability, and real-time data processing:

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENT TIER (Web Layer)                   │
│  React + Vite | Responsive UI | Interactive GIS Mapping      │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP/REST
┌──────────────────────▼──────────────────────────────────────┐
│                  APPLICATION TIER (API Layer)               │
│  Express.js | TypeScript | Port 8080 | REST API Server      │
│  Routes: /api/imagery, /api/industry, /api/actions          │
└──────────────────────┬──────────────────────────────────────┘
                       │ Child Process
┌──────────────────────▼──────────────────────────────────────┐
│            DATA PROCESSING TIER (Python Worker)              │
│  Python 3.13.5 | STAC API Integration | Geospatial Analysis │
│  Modules: pystac-client, odc-stac, rioxarray, numpy         │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│              EXTERNAL DATA SOURCES & STORAGE                 │
│  • Element-84 Earth Search (STAC Catalog)                   │
│  • Sentinel-2 L2A Collection (ESA/AWS)                       │
│  • Server/data/ (Local PNG cache + JSON metadata)           │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 Core Subsystems

#### 1.2.1 Satellite Imagery Acquisition & Processing Pipeline

**Workflow:**
1. User requests imagery comparison for a specific industrial plot (lat/lon coordinates)
2. Frontend sends compare request → Backend Express API
3. Backend spawns Python worker (`sentinel_compare.py`)
4. Python worker queries Element-84 Earth Search STAC API using pystac-client:
   - Point-based spatial query (2km buffer around plot center)
   - Temporal range: ±20 days from reference dates
   - Cloud coverage filter: <30% threshold
   - Collection: Sentinel-2 L2A (10m resolution, radiometrically corrected)
5. Retrieved scenes are processed via odc-stac and rioxarray:
   - True-color RGB generation (percentile-stretched for contrast)
   - NDVI (Normalized Difference Vegetation Index) calculation
   - Change detection mask generation
   - Metrics computation (vegetation loss %, built-up increase %, etc.)
6. PNG outputs are saved to `server/data/NRPL-XXX/` directory
7. Backend serves images via static route `/api/imagery/assets/<plotId>/<filename>`
8. Frontend displays comparison in side-by-side or slider view

**Key Technical Specifications:**
- Resolution: 0.0002 degrees per pixel (~20m at equator)
- Spatial Reference: EPSG:4326 (WGS84 latitude/longitude)
- Color Depth: 8-bit RGB (3 channels, 0-255)
- Supported View Modes: Side-by-side comparison, slider overlay view
- Temporal Range: Adjustable (default 1 month prior to current date)

#### 1.2.2 Boundary Violation Detection Engine

**Geometric Analysis:**
- **Approved Boundary:** Predefined rectangle (from plot metadata)
- **Detected Boundary:** Dynamically calculated based on analysis
- **Deviation Calculation:** Extension in four directions (left, right, top, bottom)
- **Severity Classification:**
  - `HIGH`: >15% encroachment or unauthorized vertical expansion >3m
  - `MEDIUM`: 8-15% encroachment
  - `LOW`: <8% deviation
  - `NONE`: Zero violation detected

**Visualization:**
- Green dashed line: Approved boundaries
- Red solid line: Detected/current boundaries (when violation exists)
- Highlighted zones: Unauthorized extension areas (semi-transparent red overlay)
- Detailed label: Violation type, area increase, coordinates

#### 1.2.3 Change Detection & Metrics Engine

**Analysis Metrics:**
- **Vegetation Loss (%):** NDVI degradation between periods
  - Formula: `(ndvi_before - ndvi_after) / abs(ndvi_before) * 100`
  - Indicates clearing of vegetation for construction
  
- **Built-up Increase (%):** Pixel-level detection of new structures
  - Identifies high-reflectance, low-vegetation regions
  - Quantifies urban sprawl/industrial expansion
  
- **Change Area (km²):** Approximate affected zone
  - Calculated from change mask pixel count
  - Accounts for image resolution
  
- **Cloud Coverage (%):** Data quality indicator
  - Sentinel-2 QA60 band analysis
  - Used to filter low-quality scenes

#### 1.2.4 Caching & Performance Optimization

**Strategy:**
- Pre-generated satellite imagery and metadata cached in `server/data/NRPL-XXX/`
- `result.json` stores comparison results (metadata + file paths)
- Backend checks cache before spawning Python worker
- Plot-specific requests (`plotId` parameter) directly serve cached data
- Zero regeneration overhead for repeat requests (~50ms response time)

### 1.3 Data Flow Diagram

```
[User Opens Plot Detail]
         ↓
[Frontend: PlotImageComparison.tsx]
         ↓
[API Call: compareImagery(lat, lon, beforeDate, afterDate, plotId)]
         ↓
[Express Route: POST /api/imagery/compare]
         ↓
┌─────────────────────────────────────────┐
│ Check Cache: server/data/{plotId}/     │
│ result.json exists?                     │
└────────┬────────────────────┬───────────┘
         │ YES (cached)       │ NO
         ↓                     ↓
    [Serve cached]      [Spawn Python Worker]
         ↓                     ↓
    [200 OK]           [STAC API Query]
    [JSON + URLs]           ↓
         ↓              [Process imagery]
    [Display in UI]         ↓
                       [Save PNG + result.json]
                            ↓
                       [Serve to frontend]
                            ↓
                       [Display in UI]
```

### 1.4 Security & Data Governance

- **Authentication:** JWT-based user sessions (future: LDAP/Active Directory integration)
- **Authorization:** Role-based access control (Officer, Administrator, Auditor)
- **Data Sensitivity:** Industrial plot coordinates treated as protected information
- **Audit Logging:** All comparison requests logged with timestamp, user, plot ID
- **CORS Policy:** Configured for localhost development; production: domain-specific

---

## 2. TECHNOLOGY STACK

### 2.1 Frontend Layer

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Framework** | React 18.3.1 | UI component library & state management |
| **Build Tool** | Vite 6.3.5 | Ultra-fast bundler & dev server |
| **Styling** | Tailwind CSS | Utility-first responsive design |
| **Component Library** | Radix UI (20+ primitives) | Accessible, unstyled components |
| **Icons** | Lucide React | Modern, consistent iconography |
| **Charts** | Recharts 2.15.2 | Data visualization & analytics |
| **Mapping** | Leaflet 1.9.4 | Interactive web mapping |
| **Forms** | React Hook Form 7.55.0 | Performant form state management |
| **Carousels** | Embla Carousel | Image/content carousel component |
| **Toasts** | Sonner 2.0.3 | Lightweight notification system |
| **Port** | localhost:3002 | Development server (Vite) |
| **Language** | TypeScript | Type-safe JavaScript development |

**Key Frontend Routes:**
- `/` – Landing page (project overview)
- `/dashboard` – Executive dashboard (violations, compliance stats)
- `/industrial-areas` – Map view of all surveilled plots
- `/plots/:plotId` – Detail page (imagery comparison, history)
- `/violations` – Violation log & incident tracking
- `/reports` – Analytics & compliance reports
- `/settings` – User profile & preferences

### 2.2 Backend Layer

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Runtime** | Node.js | JavaScript runtime |
| **Framework** | Express.js 4.19.2 | HTTP server & routing |
| **Language** | TypeScript | Type-safe backend development |
| **Dev Server** | ts-node | Direct TS execution (development) |
| **Compiler** | TypeScript Compiler | Production builds |
| **Validation** | Zod 3.23.8 | Runtime schema validation |
| **Authentication** | jsonwebtoken 9.0.2 | JWT token generation & verification |
| **Password Hashing** | bcryptjs 2.4.3 | Secure password storage |
| **HTTP Client** | axios 1.7.4 | STAC API communication |
| **Image Processing** | pngjs 7.0.0 | PNG encoding/decoding |
| **PDF Reports** | pdfkit 0.15.0 | Dynamic report generation |
| **File Upload** | multer 1.4.5-lts.1 | Multipart form data handling |
| **CORS** | cors 2.8.5 | Cross-origin resource sharing |
| **CSV Parsing** | csv-parse 5.5.4 | Industry data ingestion |
| **GeoTIFF** | geotiff 2.1.3 | Satellite band reading (fallback) |
| **Port** | 8080 | Express API server |

**Key API Endpoints:**
- `POST /api/imagery/compare` – Satellite image comparison
- `POST /api/imagery/search` – STAC catalog query
- `GET /api/imagery/assets/:folder/:name` – Serve PNG/data files
- `GET /api/industry/all` – List all monitored plots
- `POST /api/industry/ingest` – Import plot data from CSV
- `POST /api/auth/login` – User authentication
- `GET /api/report/generate` – Generate PDF violation report
- `POST /api/actions/escalate` – Legal action workflow

### 2.3 Python Data Processing Layer

| Library | Version | Purpose |
|---------|---------|---------|
| **pystac-client** | Latest | STAC Catalog API client |
| **odc-stac** | Latest | Sentinel-2 scene loading from STAC |
| **rioxarray** | Latest | Geospatial array operations (GeoTIFF/NetCDF) |
| **xarray** | Latest | Multi-dimensional array manipulation |
| **numpy** | Latest | Numerical computations (matrix ops) |
| **Pillow (PIL)** | Latest | PNG image encoding/decoding |
| **matplotlib** | Latest | NDVI colormap generation (fallback) |
| **Python** | 3.13.5 | Runtime environment |

**Key Python Scripts:**
- `server/scripts/sentinel_compare.py` – Main satellite analysis worker
  - Responsibilities: STAC query, band reading, NDVI calc, PNG generation, metrics

**Environment:**
- Virtual Environment: `.venv/Scripts/python.exe` (Windows)
- Activation: `.venv\Scripts\activate`
- Package Management: pip

### 2.4 External Data Sources

| Source | Purpose | API | Data Type |
|--------|---------|-----|-----------|
| **Element-84 Earth Search** | Sentinel-2 catalog | STAC v1.0 | GeoJSON, COG URLs |
| **NASA Sentinel-2 (AWS)** | Satellite imagery | S3 (cloud-optimized) | GeoTIFF (10-60m bands) |
| **Figma Design System** | UI mockups/specs | REST API | Component designs |
| **Local CSV** | Plot metadata | File system | NRPL plot coordinates |

### 2.5 Database & Storage

- **Database:** JSON file-based (`server/data/db.json`) – for demo purposes
- **Cache Storage:** Local filesystem (`server/data/NRPL-XXX/`)
  - `result.json` – Metadata & URLs
  - `visual_before.png`, `visual_after.png` – True-color imagery
  - `ndvi_before.png`, `ndvi_after.png` – Vegetation index maps
  - `change_mask.png` – Detected change areas
  
- **Future:** PostgreSQL + PostGIS for production

---

## 3. PROJECT BRIEF

### 3.1 Problem Statement

Government industrial regulatory bodies in Chhattisgarh lack real-time visibility into compliance violations across distributed industrial zones. Current enforcement mechanisms rely on:
- Manual field inspections (costly, infrequent, time-delayed)
- Static satellite imagery (outdated, not actionable)
- Paper-based complaint workflows (inefficient, non-auditable)
- No quantitative metrics for boundary/height violations

**Result:** Widespread unauthorized encroachments, unauthorized extensions, and regulatory non-compliance going undetected for months.

### 3.2 Solution Overview

The Government Industrial Land Monitoring Portal provides **automated, continuous satellite-based monitoring** enabling:

1. **Real-Time Violation Detection**
   - Monthly automated imagery comparison per plot
   - Quantified deviation metrics (area, %, zone affected)
   - Red-flagged violations within 48 hours of detection

2. **Compliance Dashboard**
   - Executive overview of violations by type, region, severity
   - Trend analysis (increasing/decreasing encroachments)
   - Region-wise compliance scorecard

3. **Enforcement Workflow**
   - Structured incident tracking (detection → inspection → escalation)
   - Digital legal notice generation
   - Scheduled field inspection coordination
   - Vendor notification system

4. **Audit & Reporting**
   - PDF violation reports (satellite evidence + measurements)
   - Historical imagery archive (before/after comparisons)
   - Compliance metrics dashboards

### 3.3 Key Business Outcomes

| Outcome | Impact |
|---------|--------|
| **Detection Speed** | 24-48 hours vs. months (field inspection lag) |
| **Coverage** | 100% of monitored plots vs. 10-20% (manual checks) |
| **Cost Reduction** | 60-70% fewer field inspections needed |
| **Evidence Quality** | Satellite imagery + quantified metrics vs. photos/reports |
| **Compliance Improvement** | 30-40% reduction in violations within 6 months |
| **Decision Making** | Data-driven prioritization of enforcement actions |

### 3.4 Monitored Industrial Plots (10 Initial Parcels)

| Plot ID | Industry Name | Area (m²) | Location | Coordinates |
|---------|---------------|-----------|----------|------------|
| NRPL-001 | Bhilai Steel Manufacturing | 25,000 | Sector 3 | 21.2514°N, 81.6296°E |
| NRPL-002 | Chhattisgarh Pharma Industries | 15,000 | Urla Phase 2 | 21.2379°N, 81.6093°E |
| NRPL-003 | TechCG Electronics Pvt. Ltd. | 12,000 | SEZ Area | 21.1458°N, 81.7450°E |
| NRPL-004 | Mahadev Textile Mills | 18,000 | Borai IA | 21.1894°N, 81.2849°E |
| NRPL-005 | Agro Foods Processing Ltd. | 10,000 | Central Zone | 21.2644°N, 81.5454°E |
| NRPL-006 | InfoTech Solutions Hub | 8,000 | Mandir Hasaud | 21.1300°N, 81.7600°E |
| NRPL-007 | ChemTech Industries | 14,000 | Siltara IA | 21.1780°N, 81.5850°E |
| NRPL-008 | AutoParts Manufacturing Co. | 11,000 | Borai Bypass | 21.1650°N, 81.3100°E |
| NRPL-009 | Green Energy Solutions | 9,000 | North Zone | 21.2100°N, 81.6800°E |
| NRPL-010 | Precision Tools & Dies Ltd. | 7,000 | Mandir Hasaud | 21.1950°N, 81.5200°E |

---

## 4. FUTURE PROSPECTS & ROADMAP

### 4.1 Phase 2: Advanced Analytics (Q2-Q3 2026)

#### 4.1.1 Machine Learning Integration
- **Deep Learning Models:**
  - Automated building footprint extraction (U-Net semantic segmentation)
  - Illegal structure detection (YOLO object detection on satellite RGB)
  - Material classification (concrete vs. vegetation vs. soil)
  
- **Anomaly Detection:**
  - Identify plots with sudden change patterns
  - Predict future violation likelihood using historical trends
  - Automated severity scoring (replaces manual classification)

- **Implementation Stack:**
  - PyTorch / TensorFlow for model training
  - ONNX for model deployment to Python worker
  - MLFlow for experiment tracking

#### 4.1.2 3D Vertical Expansion Detection
- **Dataset:** Sentinel-2 time-series + DEM (Digital Elevation Model)
- **Approach:**
  - Height estimation via shadow analysis
  - Stereo photogrammetry from multi-temporal imagery
  - Building height change tracking
- **Output:** Unauthorized height violations with confidence scores

#### 4.1.3 Temporal Analytics Dashboard
- **Time-Series Visualization:**
  - NDVI evolution plot (monthly time series per plot)
  - Built-up area progression curve
  - Compliance score trending
- **Predictive Alerts:**
  - Flag plots with increasing violation trend
  - Recommend proactive inspection scheduling

### 4.2 Phase 3: Enterprise Scale (Q4 2026 - Q1 2027)

#### 4.2.1 Database & Infrastructure
- **PostgreSQL + PostGIS:**
  - Geospatial data model (plots, boundaries, violations)
  - Efficient spatial queries (buffer, intersect, within)
  - Historical archive (all past comparisons indexed)

- **Kubernetes Deployment:**
  - Containerized Express API + Python workers
  - Auto-scaling for peak demand (monthly batch processing)
  - Geographic redundancy (cloud regions)

- **Cloud Storage:**
  - AWS S3 for satellite imagery archive
  - CloudFront CDN for image delivery
  - Glacier for long-term compliance records

#### 4.2.2 Integration with Government Systems
- **LDAP/Active Directory:** Single sign-on for government employees
- **IFMS/GFIMS:** Payment tracking (lease arrears, water charges)
- **e-Seva Portal:** Public complaint submission integration
- **Legal Case Management:** Automated notice generation & filing
- **SMS/WhatsApp Notifications:** Real-time alerts to allottees

#### 4.2.3 Expanded Geographic Scope
- Scale from 10 to 1,000+ plots across Chhattisgarh
- Multi-region support (other states)
- Integration with state-level CSRS (Centralized Satellite Monitoring System)

### 4.3 Phase 4: Ecosystem & Monetization (2027+)

#### 4.3.1 Public API & Third-Party Integrations
- RESTful API for private sector real estate compliance
- Real estate valuation services (integrating compliance data)
- Environmental impact assessments (using satellite metrics)
- Banking/Insurance risk scoring (based on plot compliance)

#### 4.3.2 Advanced Capability Expansion
- **Multi-Sensor Fusion:**
  - Sentinel-1 (SAR for all-weather monitoring)
  - Landsat-9 (for historical consistency)
  - PlanetLabs/Maxar (high-resolution commercial imagery)

- **Climate & ESG Metrics:**
  - Carbon sequestration tracking (via NDVI)
  - Water pollution detection (spectral indices)
  - Environmental compliance scoring
  - ESG reporting for industrial facilities

#### 4.3.3 Mobile App & Field Operations
- Mobile app for field officers (iOS/Android)
- Offline maps & historical comparisons
- Photo-based violation logging with GPS geotag
- Real-time sync with backend on network restoration

### 4.4 Technical Debt & Optimization

#### 4.4.1 Performance Improvements
- **STAC Search Optimization:**
  - Implement local STAC server mirror (cache popular scenes)
  - Pre-fetch imagery during off-peak hours
  - Parallel scene processing (multi-core Python)

- **Frontend Optimization:**
  - Virtual scrolling for large violation lists
  - Image lazy-loading in comparison view
  - Service workers for offline access

#### 4.4.2 Code Quality & Architecture
- **Testing:**
  - Unit tests for Python geospatial processing
  - Integration tests for API endpoints
  - E2E tests for critical workflows (compare → report)

- **Documentation:**
  - API OpenAPI/Swagger documentation
  - Python module docstrings (geospatial algorithms)
  - Deployment runbooks

- **Refactoring:**
  - Separate Python worker into microservice (Docker container)
  - Extract shared utilities into libraries
  - Centralize configuration management

### 4.5 AI/ML Enhancement (Strategic Future)

#### 4.5.1 Computer Vision Pipeline
```
Raw Sentinel-2 Bands (B2, B3, B4, B8, B11)
     ↓
Image Preprocessing (normalization, cloud masking)
     ↓
Semantic Segmentation (U-Net): buildings, vegetation, water, barren
     ↓
Boundary Detection (Canny edge + morphology)
     ↓
Change Detection (temporal difference + thresholding)
     ↓
Post-Processing (cleanup, vectorization)
     ↓
Violation Classification (area, severity, type)
     ↓
PDF Report Generation + Alerts
```

#### 4.5.2 Natural Language Processing
- Automated legal notice generation (template + data)
- Incident report summarization
- Chatbot for public inquiries (complaint guidance)

#### 4.5.3 Federated Learning (Privacy-Preserving)
- Train models across multiple state governments
- Share model improvements without exposing raw data
- Collaborative violation pattern discovery

---

## 5. IMPLEMENTATION ROADMAP

### Timeline

| Phase | Period | Key Deliverables | Status |
|-------|--------|------------------|--------|
| **Phase 1** | Jan-Mar 2026 | MVP: 10 plots, side-by-side comparison, basic metrics | ✅ Complete |
| **Phase 2** | Apr-Sep 2026 | ML models, 3D detection, temporal analytics | 📋 Planned |
| **Phase 3** | Oct 2026-Mar 2027 | Enterprise DB, Kubernetes, 1000+ plots, integrations | 📋 Planned |
| **Phase 4** | 2027+ | Public APIs, multi-sensor, mobile app, ESG metrics | 📋 Vision |

### Success Metrics

- **System Uptime:** ≥99.5% availability
- **Detection Latency:** <48 hours from satellite acquisition to alert
- **False Positive Rate:** <5% (manual review required for enforcement)
- **User Adoption:** 100% of authorized government officers
- **Cost Efficiency:** 70% reduction in inspection costs within 12 months
- **Compliance Improvement:** 40% reduction in violations year-over-year

---

## 6. CONCLUSION

The Government Industrial Land Monitoring Portal represents a paradigm shift in regulatory enforcement, leveraging **satellite remote sensing + geospatial intelligence + modern web architecture** to enable continuous, data-driven compliance monitoring at scale. 

The three-tier architecture ensures **scalability, maintainability, and extensibility**, while the integration with Earth Search STAC API and Sentinel-2 provides **unlimited, free access to global satellite data** with automated processing pipelines. 

Future phases will unlock advanced analytics (ML-based violation detection, 3D expansion tracking, predictive enforcement prioritization) and enterprise capabilities (multi-database state integration, public APIs, climate/ESG metrics), positioning the system as a **critical infrastructure for smart governance in India**.

---

**Document Version:** 1.0  
**Last Updated:** February 14, 2026  
**Project Owner:** CSDC (Chhattisgarh State Data Center)  
**Technical Lead:** [Development Team]

---

*This report is a comprehensive overview of the Government Industrial Land Monitoring Portal's design, technology, objectives, and strategic vision. All technical specifications are current as of the date indicated above.*
