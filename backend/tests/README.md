# Backend Test Suite (`backend/tests/`)

This directory contains automated unit, integration, and End-to-End test suites for the Grader Assignment System (GAS) backend.

---

## Directory Overview

```text
backend/tests/
├── e2e/
│   ├── inputs/                       # Sample Excel test files (candidates, sections, prior assignments)
│   └── matching_pipeline.e2e.test.ts # Full E2E matching pipeline test
├── integration/
│   ├── admin.controller.test.ts      # Dynamic weights API integration tests (GET/PUT /api/admin/config)
│   ├── assignments.controller.test.ts# Assignments API integration tests
│   ├── auth.controller.test.ts       # Authentication API integration tests
│   ├── candidates.controller.test.ts # Candidates API integration tests
│   ├── professors.controller.test.ts # Professor recommendations view API tests
│   └── sections.controller.test.ts   # Section upload & CRUD integration tests
├── unit/
│   ├── assignments.service.test.ts   # Scoring formula & assignment service unit tests
│   ├── candidates.service.test.ts    # Handshake Excel parser & roster unit tests
│   ├── matching.engine.test.ts       # Hungarian algorithm & matrix solver unit tests
│   ├── professors.service.test.ts    # Professor view aggregation unit tests
│   └── sections.service.test.ts      # Section service & Excel parser unit tests
└── setup.ts                          # Vitest setup file (in-memory MongoDB initialization)
```

---

## Zero-Dependency Test Execution

Tests run in-memory using `mongodb-memory-server` without requiring an active external MongoDB server.

### Running Tests

```bash
# Run all backend unit, integration, and E2E tests
npm test

# Run tests in watch mode
npm run test:watch

# Run test coverage report (@vitest/coverage-v8)
npm run test:coverage
```
