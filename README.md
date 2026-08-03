# Grader Assignment System (GAS)

**UT Dallas Senior Design Project (CS4485 - Team 7)**

An intelligent multi-resource allocation platform designed for university academic departments to globally optimize the matching of graduate and undergraduate teaching assistants (TAs) and course graders to course sections.

---

## Technical Overview

The Grader Assignment System automates what was previously a 40+ hour manual spreadsheet matching process per semester for ~300 applicants across ~80 course sections. 

Key architectural highlights:
- **Global Optimal Matching Engine**: Uses the **Hungarian (Munkres) Bipartite Matching Algorithm** ($O(V^3)$) to maximize cumulative department-wide match score across all course section slots in a single global pass, replacing greedy sequential allocation loops.
- **Dynamic Algorithm Weights API & UI**: Administrators can tune heuristic coefficients (`gpa`, `seniority`, `experience`, `keywords`, `professor_preference`) and toggle schedule conflict checks per semester via an interactive Admin UI without code modifications or server restarts.
- **Data Pipeline Ingestion**: Supports bulk ingestion of Handshake candidate application spreadsheets (`.xlsx`), professor course request sheets (`.xlsx`), and PDF resume archives (`.zip`).
- **Instructor Preference Integration**: Factors professor-requested student recommendations (by UTD ID or name) and prior semester grader history into global candidate match scores.

---

## Technology Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Shadcn UI, Lucide Icons, Material UI.
- **Backend**: Node.js, Express, TypeScript, Mongoose, JSZip, XLSX, PDF.js (`pdfjs-dist`).
- **Database**: MongoDB (Mongoose ODM) with `mongodb-memory-server` for zero-dependency automated testing.
- **DevOps & CI/CD**: Docker, Docker Compose, GitHub Actions CI Workflow.

---

## System Architecture

```text
llm-fiddling/gas/
├── backend/                  # Node.js + Express + TypeScript backend API service
│   ├── controllers/          # Admin, Assignments, Candidates, Professors, Sections controllers
│   ├── lib/                  # Hungarian matching engine & PDF resume parser
│   ├── models/               # MongoDB Mongoose schemas (AlgorithmConfig, Candidate, Section, Assignment)
│   ├── services/             # Core business logic services
│   └── tests/                # Vitest unit, integration, and E2E pipeline test suites
├── frontend/                 # React + Vite + TypeScript frontend web app
│   ├── src/components/       # UI views (AdminConfigPage, AssignmentsPage, CandidatesPage, Dashboard, etc.)
│   ├── src/context/          # SemesterContext state provider
│   └── src/lib/              # Utility functions & Excel export helpers
├── inputs/                   # Sample test input spreadsheets (Handshake candidate applications, section sheets)
├── docs/                     # Project design specifications, meeting minutes, and weekly reports
├── .github/workflows/ci.yml  # GitHub Actions automated test & build CI workflow
└── docker-compose.yml        # Multi-container orchestration (MongoDB, Backend, Frontend)
```

---

## Scoring Formula & Algorithm Tuning

Candidate suitability for a course section slot is evaluated using a weighted normalized heuristic formula:

$$\text{Total Score} = w_{\text{gpa}} \cdot S_{\text{gpa}} + w_{\text{seniority}} \cdot S_{\text{seniority}} + w_{\text{exp}} \cdot S_{\text{exp}} + w_{\text{keywords}} \cdot S_{\text{keywords}} + w_{\text{prof}} \cdot S_{\text{prof}}$$

### Weight Parameters (Default Values)
- **Seniority Weight** ($w_{\text{seniority}} = 0.20$): Scores applicant class standing (Doctorate > Masters > Senior > Junior).
- **Prior Experience Weight** ($w_{\text{exp}} = 0.80$): Scores past TA/grader experience or prior semester carry-over.
- **Keyword Match Weight** ($w_{\text{keywords}} = 0.30$): Scores resume skill keyword overlap against section requirements (e.g., `C++`, `Java`, `Operating Systems`).
- **Professor Preference Weight** ($w_{\text{prof}} = 0.50$): Boosts score when candidate UTD ID matches instructor recommendation rankings.
- **GPA Weight** ($w_{\text{gpa}} = 0.00$): Baseline eligibility filter ($\ge 3.2$).
- **Schedule Conflict Safeguard** (`enable_schedule_conflict_check = false`): Optional time-slot overlap check; when enabled, disqualifies candidates with class meeting time conflicts.

---

## Getting Started

### Prerequisites
- [Node.js (v20+)](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) *(Optional for local Docker orchestration)*

### Option A: Local Development Setup

1. **Environment Setup**:
   ```bash
   cp template.env .env
   ```

2. **Start Backend Service**:
   ```bash
   cd backend
   npm install
   npm run dev
   ```

3. **Start Frontend Web App**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. Open `http://localhost:5173` in your browser.

---

### Option B: Docker Orchestration

To run the complete stack (MongoDB database, Express backend, React frontend, Mongo Express admin UI):

```bash
# Build and launch Docker container stack
docker compose up --build
```

- **Frontend Application**: `http://localhost:3000`
- **Backend API Server**: `http://localhost:5002`
- **Mongo Express Admin UI**: `http://localhost:8081`

---

## Automated Test Suite

The project includes unit, integration, and End-to-End matching pipeline test suites for both backend and frontend.

### Running Backend Tests
```bash
cd backend
npm test                # Run Vitest test suite (48 tests across 12 files)
npm run test:coverage   # Generate v8 test coverage report
```

### Running Frontend Tests
```bash
cd frontend
npm test                # Run Vitest React component & context tests (6 tests)
npm run test:coverage   # Generate v8 test coverage report
```

---

## CI/CD Pipeline

Automated continuous integration is configured in `.github/workflows/ci.yml`. On every `push` or `pull_request` targeting `main`, GitHub Actions automatically:
1. Installs dependencies (`npm ci`).
2. Runs TypeScript type-checking and production builds (`tsc` & `vite build`).
3. Executes zero-dependency unit, integration, and E2E test suites with `mongodb-memory-server`.

---

## Module Documentation

- [Backend Documentation](file:///d:/dev/llm-fiddling/gas/backend/README.md)
- [Hungarian Matching Engine Documentation](file:///d:/dev/llm-fiddling/gas/backend/lib/README.md)
- [Backend Test Suite Documentation](file:///d:/dev/llm-fiddling/gas/backend/tests/README.md)
- [Frontend Documentation](file:///d:/dev/llm-fiddling/gas/frontend/README.md)
