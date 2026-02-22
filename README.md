
# Government Monitoring Portal Design

A comprehensive web-based monitoring platform for government agencies to track industrial areas, satellite imagery, land comparisons, and generate detailed reports. Built with a modern tech stack featuring React, TypeScript, and Node.js.

## 📋 Overview

This application provides tools for:
- Monitor industrial areas and satellite imagery in real-time
- Compare land usage and satellite data over time (Sentinel-2 imagery)
- Generate comprehensive PDF reports for analysis
- User authentication and role-based access
- Interactive map visualization with Leaflet
- Dashboard for tracking violations and notices

**Design Reference:** [Figma Design](https://www.figma.com/design/hETJBEeP5HTGI19voXLfTR/Government-Monitoring-Portal-Design)

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Install frontend dependencies:**
   ```bash
   npm install
   ```

2. **Install backend dependencies:**
   ```bash
   cd server
   npm install
   cd ..
   ```

### Running the Application

**Option 1: Run both services concurrently**
```bash
npm run dev
```
This starts the frontend on `http://localhost:3000`

Then in another terminal, start the backend:
```bash
cd server
npm run dev
```
This starts the backend on `http://localhost:8080`

**Option 2: Run services separately**

Frontend:
```bash
npm run dev
```
Backend:
```bash
cd server
npm run dev
```

## 📁 Project Structure

```
.
├── src/                    # Frontend source code (React + TypeScript)
│   ├── components/        # React components
│   ├── api/              # API integration layer
│   ├── assets/           # Static assets
│   └── styles/           # CSS stylesheets
├── server/               # Backend source code (Express + TypeScript)
│   ├── src/             # Server source files
│   ├── scripts/         # Utility scripts
│   ├── data/            # Database and data files
│   └── package.json
├── public/              # Public assets and data
├── build/               # Production build output
├── index.html           # Main HTML entry point
├── vite.config.ts       # Vite configuration
└── package.json         # Frontend dependencies
```

## 🛠️ Technology Stack

### Frontend
- **React 18** - UI library
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool and dev server
- **Leaflet** - Interactive mapping
- **Tailwind CSS** - Utility-first CSS
- **Recharts** - Data visualization

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **TypeScript** - Type-safe backend
- **Multer** - File upload handling
- **JWT** - Authentication
- **GeoTIFF** - Satellite image handling
- **PDFKit** - PDF report generation

## 📦 Build

Build the frontend for production:
```bash
npm run build
```

Build the backend:
```bash
cd server
npm run build
```

## 🔧 Development

Both the frontend and backend support hot-reloading during development:
- Frontend: Vite provides instant module replacement (HMR)
- Backend: ts-node with file watching monitors changes

## 📝 Environment Variables

Create a `.env` file in the root directory (included in `.gitignore`):
```
DATABASE_URL=your_database_url
API_KEY=your_api_key
```

For backend live CSIDC data sync, add these variables in your runtime environment:
```
CSIDC_OFFICIAL_API_URL=https://<official-csidc-endpoint>
CSIDC_OFFICIAL_API_TOKEN=<optional-bearer-token>
CSIDC_OFFICIAL_API_KEY=<optional-api-key>
CSIDC_OFFICIAL_API_ITEMS_PATH=<optional-dot-path-like-data.items>
CSIDC_OFFICIAL_API_TIMEOUT_MS=15000
CSIDC_AUTO_SYNC=true
```

### Live CSIDC data sync endpoints

- `GET /api/industry/source-status` → check whether official API config is present
- `POST /api/industry/sync-official` → pull latest records from official API into local DB
- `GET /api/industry/all` → frontend-consumed data (after sync, this returns official data)

## 📖 Features

- 🗺️ Interactive satellite mapping and monitoring
- 📊 Industrial area tracking and analysis
- 🖼️ Satellite image comparison tools
- 📄 Automated report generation (PDF)
- 👤 User authentication and profiles
- ⚠️ Violation and notice tracking
- 📱 Responsive design

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is part of the Xecelerate Hackathon initiative.

## 📞 Support

For issues, questions, or suggestions, please open an issue on the GitHub repository.
  