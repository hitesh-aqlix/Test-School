# Vidhyadhristi ERP

Vidhyadhristi ERP is a production-oriented School ERP monorepo built with the MERN stack. The repository now uses a clean `frontend` / `backend` split with scalable folder boundaries for authentication, role-based access, dashboard navigation, shared UI building blocks, and future academic/finance/attendance modules.

## Root Structure

```text
vidhyadhristi-erp/
|-- frontend/        # React + Vite application
|-- backend/         # Express + MongoDB application
|-- .env.example     # Shared environment reference
|-- .gitignore
|-- eslint.config.js
|-- package.json     # Workspace root scripts
`-- README.md
```

## Backend Structure

```text
backend/
|-- src/
|   |-- app.js
|   |-- server.js
|   |-- config/      # Env, logger, and shared runtime configuration
|   |-- constants/   # Roles and other shared enums
|   |-- controllers/ # Request/response orchestration layer
|   |-- db/          # Database connection bootstrap
|   |-- middlewares/ # Auth, validation, not-found, error handling
|   |-- models/      # Mongoose schemas/models
|   |-- modules/     # Module registry and future feature boundaries
|   |-- routes/      # Express routers and versioned route registration
|   |-- scripts/     # Seeds and operational scripts
|   |-- services/    # Business logic and token/session workflows
|   |-- utils/       # Shared helpers and response wrappers
|   `-- validators/  # Request validation rules
|-- .env.example
`-- package.json
```

## Frontend Structure

```text
frontend/
|-- src/
|   |-- app/               # App bootstrap/providers
|   |-- components/        # Shared UI primitives and reusable widgets
|   |   |-- common/
|   |   |-- dialogs/
|   |   |-- forms/
|   |   |-- navigation/
|   |   `-- tables/
|   |-- constants/         # Roles, navigation config, app constants
|   |-- features/          # Feature slices and async flows
|   |-- hooks/             # Shared React hooks
|   |-- layouts/           # Dashboard and app-level layouts
|   |-- pages/             # Route-level screens
|   |-- routes/            # Route config and guards
|   |-- services/          # API clients and domain service adapters
|   |-- store/             # Redux store and root reducer
|   |-- theme/             # Material UI theme
|   `-- utils/             # Formatting, env, and API helpers
|-- .env.example
|-- index.html
|-- package.json
`-- vite.config.js
```

## Current Phase 1 Coverage

- Workspace scaffold with `frontend` and `backend`
- JWT authentication with refresh-token rotation
- Role-aware backend middleware for `admin`, `staff`, and `student`
- Protected frontend routes and centralized route guard layer
- Shared dashboard layout with sidebar navigation and role-based menu visibility
- Redux Toolkit store structure and feature slices
- Shared form, table, and dialog starter components
- Role-based dashboard quick links driven by central navigation config
- Module registry starters for future backend domains

## Getting Started

### 1. Install dependencies

```bash
npm install
```

Install from the repository root so npm workspaces provision both `frontend` and `backend`.

### 2. Configure environment files

Create:

- `backend/.env`
- `frontend/.env`

Reference values are available in:

- `backend/.env.example`
- `frontend/.env.example`
- root `.env.example`

### 3. Seed the initial admin

```bash
npm run seed:admin
```

### 4. Start development

```bash
npm run dev
```

Or run each workspace separately:

```bash
npm run dev --workspace backend
npm run dev --workspace frontend
```

If PowerShell blocks `npm` script execution on your machine, use:

```bash
npm.cmd run dev
```

## Root Scripts

- `npm run dev` - runs backend and frontend together
- `npm run build` - builds the frontend
- `npm run start` - starts the backend
- `npm run lint` - lints both workspaces
- `npm run seed:admin` - seeds or updates the admin account

## Folder Purpose Guide

### Backend

- `config`: central runtime configuration, logging, and environment parsing
- `controllers`: thin HTTP handlers that delegate to services
- `routes`: version-aware route registration and endpoint mounting
- `models`: persistent MongoDB entities
- `middlewares`: reusable request pipeline guards and handlers
- `services`: business logic, auth flows, dashboard aggregation
- `validators`: request rules using `express-validator`
- `modules`: feature registry for active and planned domains
- `utils`: response helpers, serializer helpers, generic wrappers

### Frontend

- `app`: global providers and session bootstrap logic
- `components`: shared reusable UI, including forms/tables/dialogs/navigation
- `features`: Redux slices and feature-specific logic
- `pages`: route-level screens
- `layouts`: authenticated dashboard shell and future layout variants
- `routes`: guard components and route configuration
- `services`: API transport and domain service wrappers
- `store`: Redux store composition
- `hooks`: app-level selector and auth hooks
- `constants`: roles and centralized navigation/menu config
- `theme`: Material UI design system theme
- `utils`: generic helper functions

## Phase 2 Direction

Recommended module delivery order:

1. Users & Access
2. Academics
3. Attendance
4. Examination & Marks
5. Fees
6. Notifications
7. Reports
