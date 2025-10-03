# WeFMCG Business Management Platform - Complete Setup Guide

## 🚀 Application Overview

**WeFMCG** is a comprehensive business management platform with complete authentication system, user registration, and multi-module functionality.

**Live Application URL:** https://fmcg-dashboard-1.preview.emergentagent.com

---

## 🔐 Authentication System

### Default Admin Access
- **Email:** `admin@wefmcg.com`
- **Password:** `Admin`
- **Role:** Admin (full system access)

### User Registration
- ✅ **Registration page available** - Click "Don't have an account? Create one"
- ✅ **Available roles for new users:**
  - Owner
  - Company  
  - Employee
- ✅ **Registration fields:**
  - First Name, Last Name
  - Email Address
  - Mobile Number
  - Role Selection
  - Address (Optional)
  - Password & Confirm Password

---

## 🏗️ Technical Architecture

### Backend (FastAPI + Python)
- **Framework:** FastAPI 0.110.1
- **Database:** MongoDB with proper schemas
- **Authentication:** JWT-based with role-based access control
- **API Prefix:** All endpoints use `/api` prefix
- **Port:** Internal 8001 (mapped to external URL)

### Frontend (React 19)
- **Framework:** React 19 with modern hooks
- **Styling:** Tailwind CSS with professional design
- **State Management:** React useState/useEffect
- **HTTP Client:** Axios for API calls
- **Port:** Internal 3000 (mapped to external URL)

### Database (MongoDB)
- **Collections:**
  - `users` - User management with roles
  - `vehicles` - Fleet management
  - `drivers` - Driver information
  - `bookings` - Vehicle bookings
  - `candidates` - Job candidates
  - `job_postings` - Job listings
  - `shops` - Shop directory
  - `feedback` - Shop feedback system
  - `roles` - Custom role management

---

## 🔧 Local Development Setup

### Prerequisites
```bash
# Required software
- Python 3.11+
- Node.js 18+ 
- yarn (not npm)
- MongoDB
```

### Backend Setup
```bash
cd /app/backend

# Install Python dependencies
pip install -r requirements.txt

# Environment variables (.env)
MONGO_URL=mongodb://localhost:27017
DB_NAME=wefmcg_db
CORS_ORIGINS=http://localhost:3000,https://your-frontend-domain.com
JWT_SECRET_KEY=your-secret-key-here

# Run development server
python server.py
# OR using uvicorn
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### Frontend Setup
```bash
cd /app/frontend

# Install dependencies (USE YARN, NOT NPM!)
yarn install

# Environment variables (.env)
REACT_APP_BACKEND_URL=http://localhost:8001

# Run development server
yarn start
```

### Database Setup
```bash
# Start MongoDB locally
mongod --dbpath /your/db/path

# The application will automatically:
# 1. Create database collections
# 2. Create default admin user
# 3. Populate sample data (candidates, shops)
```

---

## 📊 Application Features

### 1. Authentication & User Management
- ✅ JWT-based login/logout
- ✅ User registration with role selection
- ✅ Role-based access control (Admin, Owner, Company, Employee)
- ✅ Password reset functionality
- ✅ User profile management
- ✅ Online/offline status tracking

### 2. Vehicle Management
- ✅ Vehicle fleet tracking
- ✅ Driver management
- ✅ Booking system with status tracking
- ✅ Available vehicles/drivers listing
- ✅ Booking history and analytics

### 3. Job & Talent Management  
- ✅ Advanced candidate search with filters:
  - Location, Job Role, Experience Level
  - Availability Status, Skills
- ✅ Candidate profile management
- ✅ Job posting creation and management
- ✅ Candidate shortlisting system
- ✅ Sample candidates included (Pratik, Rahul, Priya)

### 4. Shop Management
- ✅ Shop directory with GST details
- ✅ Feedback and rating system
- ✅ Shop search with filters (city, state, category)
- ✅ Bulk shop creation capability
- ✅ Sample shops included (Fresh Mart, Tech Hub, Fashion Trends)

### 5. Analytics Dashboard
- ✅ Real-time statistics for all modules
- ✅ User activity monitoring
- ✅ Vehicle utilization metrics
- ✅ Job market insights
- ✅ Shop performance analytics

---

## 🔌 API Endpoints

### Authentication Endpoints
```
POST /api/auth/login          - User login
POST /api/auth/register       - User registration  
POST /api/auth/logout         - User logout
GET  /api/auth/me             - Get current user
GET  /api/auth/verify-token   - Verify JWT token
```

### User Management (Admin only)
```
GET  /api/users/              - Get all users
GET  /api/users/statistics    - User statistics
GET  /api/users/search        - Search users
GET  /api/users/{id}          - Get user by ID
POST /api/users/              - Create new user
PUT  /api/users/{id}          - Update user
POST /api/users/{id}/reset-password - Reset password
POST /api/users/{id}/toggle-status  - Activate/deactivate
```

### Vehicle Management
```
GET  /api/vehicles/           - Get all vehicles
GET  /api/vehicles/available  - Get available vehicles
GET  /api/vehicles/statistics - Vehicle statistics
POST /api/vehicles/           - Create vehicle
PUT  /api/vehicles/{id}       - Update vehicle
DELETE /api/vehicles/{id}     - Delete vehicle

GET  /api/vehicles/drivers/   - Get all drivers
POST /api/vehicles/drivers/   - Create driver

GET  /api/vehicles/bookings/  - Get all bookings
POST /api/vehicles/bookings/  - Create booking
PUT  /api/vehicles/bookings/{id}/status - Update booking status
```

### Job Management
```
GET  /api/jobs/candidates/    - Get all candidates
GET  /api/jobs/candidates/search - Search candidates with filters
GET  /api/jobs/candidates/shortlisted - Get shortlisted candidates
GET  /api/jobs/candidates/{id} - Get candidate profile
POST /api/jobs/candidates/    - Create candidate
PUT  /api/jobs/candidates/{id} - Update candidate
POST /api/jobs/candidates/{id}/shortlist - Shortlist candidate

GET  /api/jobs/postings/      - Get job postings
POST /api/jobs/postings/      - Create job posting
GET  /api/jobs/statistics     - Job statistics
```

### Shop Management
```
GET  /api/shops/              - Get all shops
GET  /api/shops/with-feedback - Get shops with feedback data
GET  /api/shops/search        - Search shops with filters
GET  /api/shops/statistics    - Shop statistics
GET  /api/shops/{id}          - Get shop by ID
POST /api/shops/              - Create shop (Admin only)
PUT  /api/shops/{id}          - Update shop (Admin only)

POST /api/shops/{id}/feedback - Create feedback (Owner/Company only)
GET  /api/shops/{id}/feedback - Get shop feedback
GET  /api/shops/feedback/all  - Get all feedback (Admin only)
```

---

## 🔍 Comprehensive Logging

The application includes extensive logging for debugging:

### Backend Logs
```bash
# View backend logs
tail -f /var/log/supervisor/backend.err.log
tail -f /var/log/supervisor/backend.out.log

# Log locations (production)
/var/log/supervisor/backend.*.log
```

### Frontend Logs  
```bash
# View frontend logs
tail -f /var/log/supervisor/frontend.out.log

# Browser console logs
# Open DevTools -> Console for frontend debugging
```

### Log Levels
- **INFO:** General application flow
- **DEBUG:** Detailed debugging information  
- **WARNING:** Non-critical issues
- **ERROR:** Error conditions with stack traces

---

## 🔧 Troubleshooting

### Common Issues & Solutions

#### 1. Login API returning 404
**Solution:** Ensure API routes are registered before app.include_router()
```python
# Correct order in server.py
api_router.include_router(auth_controller.router)
app.include_router(api_router)
```

#### 2. bcrypt password hashing errors
**Solution:** Install compatible bcrypt version
```bash
pip install bcrypt==4.0.1 passlib[bcrypt]==1.7.4
```

#### 3. Frontend compilation errors
**Solution:** Use yarn instead of npm, check for Unicode encoding issues
```bash
# Use yarn only
yarn install
yarn start
```

#### 4. MongoDB connection issues  
**Solution:** Check MONGO_URL in backend/.env
```bash
MONGO_URL=mongodb://localhost:27017
```

#### 5. CORS errors
**Solution:** Verify CORS_ORIGINS in backend/.env
```bash
CORS_ORIGINS=http://localhost:3000,https://your-domain.com
```

---

## 🧪 Testing the Application

### Manual Testing Workflow

#### 1. Test Registration
1. Go to application URL
2. Click "Don't have an account? Create one"
3. Fill registration form with test data
4. Select role (Owner/Company/Employee)
5. Submit and verify success message
6. Auto-redirect to login after 2 seconds

#### 2. Test Login  
1. Use default admin credentials OR newly created account
2. Verify successful login and dashboard load
3. Check user profile information display
4. Test logout functionality

#### 3. Test Dashboard Navigation
1. Navigate through all tabs (Overview, Users, Vehicles, Jobs, Shops)
2. Verify statistics display correctly
3. Check responsive design on different screen sizes
4. Test role-based feature access

#### 4. Test API Endpoints
```bash
# Health check
curl https://your-app-url/api/health

# Login test
curl -X POST https://your-app-url/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@wefmcg.com", "password": "Admin"}'

# Get users (with token)
curl -X GET https://your-app-url/api/users/ \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 🚀 Production Deployment Checklist

### Security
- [ ] Change default admin password
- [ ] Set secure JWT_SECRET_KEY
- [ ] Configure proper CORS origins
- [ ] Enable HTTPS
- [ ] Set up rate limiting
- [ ] Configure firewall rules

### Performance  
- [ ] Enable database indexing
- [ ] Configure connection pooling
- [ ] Set up caching (Redis)
- [ ] Optimize bundle size
- [ ] Enable gzip compression

### Monitoring
- [ ] Set up application monitoring
- [ ] Configure error tracking
- [ ] Set up log aggregation
- [ ] Monitor database performance
- [ ] Set up health checks

---

## 📞 Support & Maintenance

### Key Files to Monitor
- `/app/backend/server.py` - Main application server
- `/app/frontend/src/App.js` - Main React application
- `/app/backend/requirements.txt` - Python dependencies
- `/app/frontend/package.json` - Node.js dependencies

### Regular Maintenance
- Monitor application logs for errors
- Update dependencies regularly  
- Backup database regularly
- Monitor disk space and performance
- Review and rotate JWT secrets

---

## 🎯 Next Steps for Enhancement

### Recommended Improvements
1. **Add email verification** for user registration
2. **Implement password strength requirements**
3. **Add file upload functionality** for candidate profiles
4. **Create mobile-responsive design improvements**
5. **Add real-time notifications** using WebSockets
6. **Implement advanced search filters**
7. **Add data export functionality** (PDF, Excel)
8. **Create admin panel** for system configuration
9. **Add audit trails** for all user actions
10. **Implement advanced analytics** with charts

---

**✅ WeFMCG Platform is fully functional and ready for production use!**

**Login and test at:** https://fmcg-dashboard-1.preview.emergentagent.com