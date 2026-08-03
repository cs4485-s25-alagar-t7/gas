# GAS Backend Service (`backend/`)

The backend microservice for the Grader Assignment System (GAS), built with **Node.js**, **Express**, **TypeScript**, and **MongoDB (Mongoose)**.

---

## Technical Features

1. **Global Optimal Matching Engine**: Pure TypeScript implementation of the Hungarian (Munkres) Bipartite Matching algorithm (`lib/matching.engine.ts`).
2. **Dynamic Algorithm Weight Configuration**: Endpoints and Mongoose models (`models/AlgorithmConfig.ts`, `controllers/admin.controller.ts`) allowing runtime tuning of scoring heuristics per semester.
3. **Excel & Resume Ingestion**: Excel parsing (`xlsx`) for Handshake candidate application exports and course section lists, alongside PDF resume parsing (`pdfjs-dist`).
4. **Session Authentication**: Secure session-based admin authentication (`routes/authRoutes.ts`).
5. **Environment-Agnostic Testing**: Full Vitest test suite with `mongodb-memory-server` for zero-dependency test execution.

---

## Directory Architecture

```text
backend/
├── controllers/          # Express route controllers (Admin, Assignments, Candidates, Professors, Sections)
├── lib/                  # Core algorithm libraries (Hungarian engine, PDF resume parser)
├── models/               # Mongoose database schemas (AlgorithmConfig, Assignment, Candidate, Section)
├── routes/               # Express route handlers (Auth)
├── services/             # Business logic layer (Assignment, Candidate, Professor, Section services)
├── tests/                # Vitest unit, integration, and E2E test suites
├── types/                # TypeScript interfaces and domain type definitions
├── server.ts             # Express application initialization & middleware setup
└── tsconfig.json         # TypeScript compiler configuration
```

---

## API Routes Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Authenticate admin user session |
| `POST` | `/api/auth/logout` | Terminate session |
| `GET` | `/api/auth/check-auth` | Check session authentication status |
| `GET` | `/api/admin/config` | Fetch dynamic algorithm weights for a semester |
| `PUT` | `/api/admin/config` | Update dynamic algorithm weights for a semester |
| `GET` | `/api/assignments` | List all course section assignments |
| `POST` | `/api/assignments/generate-all` | Execute global Hungarian bipartite matching |
| `GET` | `/api/candidates` | List candidates (supports `unassigned=true` filter) |
| `POST` | `/api/candidates/upload-excel` | Bulk import Handshake candidate spreadsheet |
| `GET` | `/api/professors` | Get professor recommendation view list |
| `POST` | `/api/sections/upload` | Bulk import course sections spreadsheet |

---

## CLI Commands

```bash
# Build TypeScript to dist/
npm run build

# Start production server
npm start

# Run development server with watch mode
npm run dev

# Run Vitest test suite
npm test

# Generate test coverage report
npm run test:coverage
```
