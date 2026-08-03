import { TimeSlot } from '../types/domain.types.js';

/**
 * Normalizes day abbreviations like "MW", "TR", "MWF" or full names into standardized day sets.
 */
function expandDays(dayStr: string): Set<string> {
  const days = new Set<string>();
  const normalized = dayStr.trim().toUpperCase();

  if (normalized.includes('M') || normalized.includes('MON')) days.add('MONDAY');
  if (normalized.includes('TUE') || (normalized.includes('T') && !normalized.includes('TH') && !normalized.includes('SAT'))) days.add('TUESDAY');
  if (normalized.includes('W') || normalized.includes('WED')) days.add('WEDNESDAY');
  if (normalized.includes('TH') || normalized.includes('R') || normalized.includes('THU')) days.add('THURSDAY');
  if (normalized.includes('F') || normalized.includes('FRI')) days.add('FRIDAY');
  if (normalized.includes('SAT')) days.add('SATURDAY');
  if (normalized.includes('SUN')) days.add('SUNDAY');

  return days;
}

/**
 * Converts a time string like "10:00" or "13:30" to total minutes from midnight.
 */
function timeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const parts = timeStr.split(':');
  const hours = parseInt(parts[0], 10) || 0;
  const minutes = parseInt(parts[1], 10) || 0;
  return hours * 60 + minutes;
}

/**
 * Checks if a candidate's class schedule conflicts with a section's meeting times.
 */
export function hasScheduleConflict(candidateSchedule?: TimeSlot[], sectionTimes?: TimeSlot[]): boolean {
  if (!candidateSchedule || candidateSchedule.length === 0 || !sectionTimes || sectionTimes.length === 0) {
    return false;
  }

  for (const candidateSlot of candidateSchedule) {
    const candidateDays = expandDays(candidateSlot.day);
    const candStart = timeToMinutes(candidateSlot.startTime);
    const candEnd = timeToMinutes(candidateSlot.endTime);

    for (const sectionSlot of sectionTimes) {
      const sectionDays = expandDays(sectionSlot.day);
      const secStart = timeToMinutes(sectionSlot.startTime);
      const secEnd = timeToMinutes(sectionSlot.endTime);

      const hasCommonDay = Array.from(candidateDays).some(day => sectionDays.has(day));
      if (hasCommonDay) {
        // Overlap condition: start1 < end2 && start2 < end1
        if (candStart < secEnd && secStart < candEnd) {
          return true;
        }
      }
    }
  }

  return false;
}

/**
 * Solves Maximum Weight Bipartite Matching using the Hungarian (Munkres) Algorithm.
 * @param weightMatrix M x N matrix where weightMatrix[i][j] is score for (slot i, candidate j).
 * @returns Array of length M where result[i] is index of assigned candidate j, or -1 if unassigned.
 */
export function solveMaxWeightBipartiteMatching(weightMatrix: number[][]): number[] {
  const numRows = weightMatrix.length;
  if (numRows === 0) return [];
  const numCols = weightMatrix[0].length;
  if (numCols === 0) return new Array(numRows).fill(-1);

  const dim = Math.max(numRows, numCols);

  // Find max value to convert to minimization problem: cost = maxVal - weight
  let maxVal = -Infinity;
  for (let i = 0; i < numRows; i++) {
    for (let j = 0; j < numCols; j++) {
      if (weightMatrix[i][j] > maxVal && weightMatrix[i][j] !== -Infinity) {
        maxVal = weightMatrix[i][j];
      }
    }
  }
  if (maxVal === -Infinity) maxVal = 0;

  // Build square cost matrix (dim x dim), padded with large dummy cost for invalid/out-of-bounds cells
  const LARGE_COST = 1e9;
  const cost: number[][] = Array.from({ length: dim }, () => new Array(dim).fill(LARGE_COST));

  for (let i = 0; i < numRows; i++) {
    for (let j = 0; j < numCols; j++) {
      if (weightMatrix[i][j] <= -1e8 || weightMatrix[i][j] === -Infinity) {
        cost[i][j] = LARGE_COST;
      } else {
        cost[i][j] = maxVal - weightMatrix[i][j];
      }
    }
  }

  // Hungarian Algorithm implementation (1-indexed 0-column augmentation)
  const u = new Array(dim + 1).fill(0);
  const v = new Array(dim + 1).fill(0);
  const p = new Array(dim + 1).fill(0);
  const way = new Array(dim + 1).fill(0);

  for (let i = 1; i <= dim; i++) {
    p[0] = i;
    let j0 = 0;
    const minv = new Array(dim + 1).fill(Infinity);
    const used = new Array(dim + 1).fill(false);

    do {
      used[j0] = true;
      const i0 = p[j0];
      let delta = Infinity;
      let j1 = 0;

      for (let j = 1; j <= dim; j++) {
        if (!used[j]) {
          const cur = cost[i0 - 1][j - 1] - u[i0] - v[j];
          if (cur < minv[j]) {
            minv[j] = cur;
            way[j] = j0;
          }
          if (minv[j] < delta) {
            delta = minv[j];
            j1 = j;
          }
        }
      }

      for (let j = 0; j <= dim; j++) {
        if (used[j]) {
          u[p[j]] += delta;
          v[j] -= delta;
        } else {
          minv[j] -= delta;
        }
      }

      j0 = j1;
    } while (p[j0] !== 0);

    do {
      const j1 = way[j0];
      p[j0] = p[j1];
      j0 = j1;
    } while (j0 !== 0);
  }

  // Extract matching result for the original numRows x numCols matrix
  const result = new Array(numRows).fill(-1);
  for (let j = 1; j <= dim; j++) {
    const row = p[j] - 1;
    const col = j - 1;
    if (row < numRows && col < numCols) {
      if (cost[row][col] < LARGE_COST / 2) {
        result[row] = col;
      }
    }
  }

  return result;
}
