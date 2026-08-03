# GAS Frontend Application (`frontend/`)

The single-page web interface for the Grader Assignment System (GAS), built with **React**, **Vite**, **TypeScript**, **Tailwind CSS**, and **Shadcn UI**.

---

## Technical Features

1. **Dashboard Overview**: Actionable system metrics, recent activity feed, and semester quick-select controls.
2. **Algorithm Configuration Tab (`AdminConfigPage.tsx`)**: Interactive sliders to adjust matching weights (`gpa`, `seniority`, `experience`, `keywords`, `professor_preference`) and toggle schedule conflict disqualifications in real time.
3. **Assignments Management View**: View globally matched grader-section pairs, search/sort assignments, and manually swap or auto-assign individual section slots.
4. **Candidates Roster View**: Candidate pool table with status filtering (assigned vs. unassigned), Handshake Excel upload, and resume ZIP ingestion.
5. **Professors Recommendation View**: Aggregated instructor view comparing professor-requested candidates against actual algorithm assignments and application statuses.
6. **Semester Context State**: Global React Context (`SemesterContext.tsx`) managing current season/year selection across views.

---

## Directory Architecture

```text
frontend/
├── src/
│   ├── components/       # Main view pages (AdminConfigPage, AssignmentsPage, CandidatesPage, Dashboard, Login, ProfessorsPage, Sidebar)
│   ├── context/          # React Context providers (SemesterContext)
│   ├── lib/              # Utility functions (Excel export helper, class merging)
│   ├── test/             # Vitest test setup and localStorage mocks
│   ├── App.tsx           # Router configuration and layout wrapper
│   └── main.tsx          # Application entry point
├── package.json          # Frontend dependencies and npm scripts
└── vite.config.ts        # Vite build tool configuration
```

---

## CLI Commands

```bash
# Start Vite development server
npm run dev

# Build production bundle to dist/
npm run build

# Preview production build locally
npm run preview

# Run Vitest component & context unit tests
npm test

# Generate test coverage report
npm run test:coverage

# Run ESLint linter
npm run lint
```
