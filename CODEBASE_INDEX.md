# Vidhyadhristi ERP - Codebase Index

**Project**: School Management System (MERN Stack)  
**Status**: Production-oriented, Phase 1 implementation  
**Last Updated**: April 6, 2026

---

## 📋 Quick Navigation

### Backend Structure
- **Entry Point**: [backend/src/server.js](backend/src/server.js)
- **App Config**: [backend/src/app.js](backend/src/app.js)
- **Routes**: [backend/src/routes/](backend/src/routes/)
- **Controllers**: [backend/src/controllers/](backend/src/controllers/) (14 files)
- **Models**: [backend/src/models/](backend/src/models/) (24 schemas)
- **Services**: [backend/src/services/](backend/src/services/)
- **Middleware**: [backend/src/middlewares/](backend/src/middlewares/) (5 handlers)

### Frontend Structure
- **Entry Point**: [frontend/src/main.jsx](frontend/src/main.jsx)
- **Root Component**: [frontend/src/App.jsx](frontend/src/App.jsx)
- **Pages**: [frontend/src/pages/](frontend/src/pages/)
- **Components**: [frontend/src/components/](frontend/src/components/)
- **Redux Store**: [frontend/src/store/](frontend/src/store/)
- **Routes Config**: [frontend/src/routes/](frontend/src/routes/)

---

## 🏗️ Architecture Overview

### Project Type
- **Monorepo** using npm workspaces
- **Backend**: Node.js v20+, Express.js, MongoDB, Mongoose
- **Frontend**: React, Vite, Redux Toolkit, Material UI
- **Authentication**: JWT + Refresh Token Rotation
- **Security**: Helmet, CORS, Rate Limiting, bcryptjs

### Core Features
✅ JWT Authentication with refresh tokens  
✅ Role-based access control (Admin, Staff, Student)  
✅ Modular backend architecture  
✅ Protected frontend routes  
✅ Redux state management  
✅ Shared UI component library  
✅ Structured logging (Pino)

---

## 📦 Backend Modules (16 Feature Areas)

| Module | Purpose | Routes File |
|--------|---------|------------|
| **academics** | Course & curriculum management | academics.routes.js |
| **attendance** | Student/staff attendance tracking | attendance.routes.js |
| **auth** | Login, registration, token management | auth.routes.js |
| **communication** | Announcements & notifications | communication.routes.js |
| **dashboard** | Role-specific dashboards & metrics | dashboard.routes.js |
| **exams** | Exam schedules & student results | exams.routes.js |
| **expenses** | Expense tracking & reporting | expenses.routes.js |
| **fees** | Fee structures, payments, assignments | fees.routes.js |
| **masterSetup** | System configuration & settings | masterSetup.routes.js |
| **reports** | System reports & exports | (reports module) |
| **schoolProfile** | School information & settings | schoolProfile.routes.js |
| **staff** | Staff management & assignments | staff.routes.js |
| **students** | Student records & information | student.routes.js |
| **timetable** | Class schedules & periods | timetable.routes.js |
| **transport** | Routes, vehicles, drivers | transport.routes.js |
| **users** | User management & permissions | (users module) |

---

## 🗄️ Database Models (24 Total)

### User & Auth
- **User** - System users (admin, staff, student)
- **RefreshToken** - Token management for rotation
- **SchoolProfile** - School information

### Academic
- **Academics** - Course/subject definitions
- **ClassTimetable** - Schedule for classes
- **PeriodMaster** - Class periods configuration
- **ExamSchedule** - Exam dates & details
- **StudentExamResult** - Student exam scores

### Attendance
- **StudentAttendance** - Daily student attendance
- **StaffAttendance** - Daily staff attendance

### Finance
- **FeeStructure** - Fee definitions & amounts
- **StudentFeeAssignment** - Student fee assignments
- **FeePayment** - Payment records
- **ExpenseCategory** - Expense types
- **ExpenseEntry** - Individual expenses
- **ExpenseParty** - Vendors/suppliers
- **CashbookEntry** - Cash transactions

### Transport
- **TransportRoute** - Route definitions
- **TransportVehicle** - Vehicle inventory
- **TransportDriver** - Driver information
- **TransportLocation** - Stop locations
- **StudentTransportAssignment** - Student transport assignments

### Communication
- **Announcement** - System announcements
- **NotificationDelivery** - Notification tracking
- **MasterSetup** - System configuration

---

## 🔐 Authentication & Authorization

### Middleware Stack
1. **CORS & Helmet** - Security headers
2. **Cookie Parser** - HTTP-only cookie handling
3. **Authentication** - JWT verification
4. **Authorization** - Role-based access control (RBAC)
5. **Validation** - Request schema validation
6. **Rate Limiting** - API throttling
7. **Error Handler** - Global error processing

### Roles
- **Admin** - Full system access
- **Staff** - Role-dependent access (teacher, principal, etc.)
- **Student** - Read-only access to own data

---

## 🚀 Development Workflow

### Installation
```bash
npm install  # From root (provisions both workspaces)
```

### Environment Setup
Create `.env` files from `.example` versions:
- `backend/.env` - Database, JWT, CORS settings
- `frontend/.env` - API base URL, environment mode

### Running Locally
```bash
npm run dev      # Start backend (nodemon) + frontend (Vite) concurrently
npm run lint     # Run ESLint (zero-warning policy enforced)
npm run seed:admin  # Create initial admin user
```

### Building for Production
```bash
npm run build    # Build frontend
npm start        # Run backend in production
```

---

## 📂 Key File Locations

### Configuration
- [backend/src/config/env.js](backend/src/config/env.js) - Environment variables
- [backend/src/config/logger.js](backend/src/config/logger.js) - Logging setup
- [backend/.env.example](backend/.env.example) - Backend config template
- [frontend/.env.example](frontend/.env.example) - Frontend config template

### Database
- [backend/src/db/connectDb.js](backend/src/db/connectDb.js) - MongoDB connection
- [backend/src/models/](backend/src/models/) - All 24 Mongoose schemas

### Request Handling
- [backend/src/middlewares/authenticate.js](backend/src/middlewares/authenticate.js) - JWT auth
- [backend/src/middlewares/authorize.js](backend/src/middlewares/authorize.js) - RBAC checks
- [backend/src/middlewares/validateRequest.js](backend/src/middlewares/validateRequest.js) - Input validation
- [backend/src/middlewares/errorHandler.js](backend/src/middlewares/errorHandler.js) - Error handling

### API Response
- [backend/src/utils/apiResponse.js](backend/src/utils/apiResponse.js) - Response wrapper utilities

### Frontend State
- [frontend/src/store/](frontend/src/store/) - Redux store & slices
- [frontend/src/routes/](frontend/src/routes/) - Route guards & config
- [frontend/src/services/](frontend/src/services/) - API clients & adapters

---

## 🔄 Request/Response Flow

```
Frontend (React/Redux)
        ↓
API Client (axios/fetch)
        ↓
Express Routes (v1/*)
        ↓
Middleware Chain
        ↓
Controller (Request Handler)
        ↓
Service (Business Logic)
        ↓
Model (Database Query)
        ↓
MongoDB
        ↓
[Response returns via apiResponse utils]
```

---

## 📊 Statistics

| Category | Count |
|----------|-------|
| Database Models | 24 |
| Controllers | 14 |
| Feature Modules | 16 |
| API Route Files | 15+ |
| Middleware Files | 5 |
| Frontend Pages | ~20+ |
| Components | ~30+ |

---

## 🛠️ Technology Summary

**Backend Stack**
- Express.js 4.21
- MongoDB 8.8 (Mongoose ODM)
- JWT 9.0 (authentication)
- Pino 9.5 (logging)
- Helmet 8.0 (security)
- bcryptjs 2.4 (password hashing)

**Frontend Stack**
- React 18+ (Vite)
- Redux Toolkit (state)
- Material UI (components)
- Axios/Fetch (HTTP)
- React Router (navigation)

**Development**
- Node.js 20+
- ESLint 9.16 (zero warnings)
- Nodemon (backend watch)
- Concurrently (dual dev server)

---

## 📝 Notes

- **Zero-warning ESLint policy** enforced at root level
- **HTTP-only cookies** for secure token storage
- **Environment-based configuration** for dev/prod
- **Modular controller-service-model** pattern
- **Redux Toolkit** for predictable state management
- **Centralized route guards** for protected frontend routes
- **API versioning** ready (v1 routes structure in place)

---

## 🔗 Related Documentation

- **Project README**: [README.md](README.md)
- **Backend Package**: [backend/package.json](backend/package.json)
- **Frontend Package**: [frontend/package.json](frontend/package.json)

---

_For detailed architecture notes, see `/memories/repo/` files created during codebase indexing._
