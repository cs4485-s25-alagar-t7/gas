# Repository Architectural & Engineering Guidelines

## 1. Matching Engine Architecture (Hungarian Algorithm)
- Model multi-resource allocation as a Global Maximum Weight Bipartite Matching problem using the Hungarian algorithm (`matching.engine.ts`). Avoid sequential greedy loops.
- All candidate score adjustments (GPA, Seniority, Keywords, Professor Preferences) must be normalized into a cost/score matrix before executing bipartite matching.

## 2. Dynamic Weight Configuration
- Read scoring weights dynamically per semester from `AlgorithmConfig` with `DEFAULT_WEIGHTS` fallback.
- Never hardcode scoring coefficients inside service functions.

## 3. Disqualification Feature Toggles
- Default constraint disqualification toggles (`enable_schedule_conflict_check`) to `false` to maintain compatibility with input datasets that lack schedule attributes.

## 4. Environment-Agnostic Test Design
- Use `mongodb-memory-server` for zero-dependency database integration tests.
- Package sample test files within `tests/e2e/inputs/` and resolve paths dynamically using `fs.existsSync()`.
- Ensure CI workflows fail only on true compilation or test failures.
