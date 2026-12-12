# Danh sách file trong dự án Web GIS

## Backend Files

### Core Files
- `backend/app/main.py` - FastAPI application entry point
- `backend/app/config.py` - Configuration settings
- `backend/app/database.py` - Database connection and session management

### API Files
- `backend/app/api/routes.py` - Basic API routes
- `backend/app/api/gis_routes.py` - GIS-specific API routes

### Models
- `backend/app/models/models.py` - SQLAlchemy models for all tables

### Schemas
- `backend/app/schemas/schemas.py` - Pydantic schemas for request/response validation

### Services
- `backend/app/services/qcvn_service.py` - QCVN compliance calculation service
- `backend/app/services/report_service.py` - Report generation service (Excel, PDF)

### Configuration
- `backend/requirements.txt` - Python dependencies
- `backend/.env.example` - Environment variables template
- `backend/Dockerfile` - Docker configuration for backend
- `backend/README.md` - Backend documentation

## Frontend Files

### Core Files
- `frontend/src/main.jsx` - React app entry point
- `frontend/src/App.jsx` - Main app component with routing
- `frontend/src/index.css` - Global styles with Tailwind CSS

### Components
- `frontend/src/components/MainMap.jsx` - Main map component with Leaflet
- `frontend/src/components/TimeSlider.jsx` - Time slider for temporal data
- `frontend/src/components/AdminDashboard.jsx` - Admin dashboard with charts
- `frontend/src/components/CitizenPortal.jsx` - Citizen feedback portal
- `frontend/src/components/Layout.jsx` - Layout wrapper component

### Configuration
- `frontend/package.json` - Node.js dependencies
- `frontend/vite.config.js` - Vite configuration
- `frontend/tailwind.config.js` - Tailwind CSS configuration
- `frontend/postcss.config.js` - PostCSS configuration
- `frontend/index.html` - HTML entry point
- `frontend/Dockerfile` - Docker configuration for frontend
- `frontend/nginx.conf` - Nginx configuration
- `frontend/README.md` - Frontend documentation

## Database Files

- `database/01_create_postgis_tables.sql` - SQL script to create PostGIS tables
- `database/02_sample_data.sql` - Sample data for testing

## Documentation Files

- `README.md` - Main project documentation
- `QUICKSTART.md` - Quick start guide
- `ARCHITECTURE.md` - System architecture documentation
- `API_DOCUMENTATION.md` - Detailed API documentation
- `USER_GUIDE.md` - User guide for the application
- `TEST_CASES.md` - Test cases and scenarios
- `DEPLOYMENT.md` - Deployment guide

## Configuration Files

- `docker-compose.yml` - Docker Compose configuration
- `package.json` - Root package.json for scripts
- `.gitignore` - Git ignore file
- `init_db.py` - Database initialization script
- `test_connection.py` - Connection test script
- `start.sh` - Quick start script

## File Count Summary

- **Backend**: 12 files
- **Frontend**: 15 files
- **Database**: 2 files
- **Documentation**: 7 files
- **Configuration**: 8 files
- **Total**: 44 files

## Key Features Implemented

### Backend
✅ FastAPI application structure
✅ Database models with SQLAlchemy
✅ API routes for all entities
✅ QCVN compliance calculation
✅ ST_Buffer spatial analysis
✅ Report generation (Excel, PDF)
✅ Authentication and authorization
✅ File upload handling
✅ Health check endpoint

### Frontend
✅ React 18 with Vite
✅ Leaflet map integration
✅ Chart.js visualizations
✅ Time slider component
✅ Admin dashboard
✅ Citizen portal
✅ Tailwind CSS styling
✅ Responsive design

### Database
✅ PostGIS tables with spatial indexes
✅ QCVN calculation functions
✅ Buffer analysis functions
✅ Sample data
✅ Proper SRID configuration

### Documentation
✅ Comprehensive README
✅ API documentation
✅ User guide
✅ Test cases
✅ Deployment guide
✅ Architecture documentation
✅ Quick start guide

## Next Steps

1. Set up PostgreSQL and PostGIS
2. Run database initialization
3. Install backend dependencies
4. Install frontend dependencies
5. Configure environment variables
6. Start backend and frontend servers
7. Test the system
8. Deploy to production
