# Backend Core Libraries (`backend/lib/`)

This directory contains core mathematical and analytical library modules used by the Grader Assignment System (GAS).

---

## 1. Hungarian Matching Engine (`matching.engine.ts`)

The matching engine implements the **Global Maximum Weight Bipartite Matching (Hungarian / Munkres Algorithm)** to globally optimize grader assignments across all course section slots in a single pass.

### Mathematical Formulation
The allocation problem is modeled as a bipartite graph between $M$ course section slots (each section expanded by `num_required_graders`) and $N$ candidate applicants:
- **Cost Matrix Transformation**: Converts weighted candidate match scores $S_{i, j}$ into a minimization cost matrix $C_{i, j} = \max(S) - S_{i, j}$.
- **Complexity**: Solves global allocation in $O(V^3)$ time, avoiding greedy sequential loops where early sections consume top candidates.

### Key Exported Functions

```typescript
// Solves Maximum Weight Bipartite Matching for a given score matrix
solveMaxWeightBipartiteMatching(costMatrix: number[][]): number[]

// Detects time-slot overlaps between candidate class schedules and section meeting times
hasScheduleConflict(
  candidateSchedule?: ScheduleTimeSlot[],
  sectionTimes?: ScheduleTimeSlot[]
): boolean
```

---

## 2. Resume Parser Sub-library (`resume-parser/`)

Processes raw PDF resume text to extract candidate experience, education, skills, and prior TA/grader keywords.

### Structure
- `services/parsing.service.ts`: Entry point for PDF buffer extraction using `pdfjs-dist`.
- `lib/resume-from-pdf/`: Sections extraction (experience, education, projects, skills).
- `lib/redux/resumeSlice.ts`: State representation for parsed resume data.
