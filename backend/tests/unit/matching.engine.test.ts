import { describe, it, expect } from 'vitest';
import { hasScheduleConflict, solveMaxWeightBipartiteMatching } from '../../lib/matching.engine.js';
import { TimeSlot } from '../../types/domain.types.js';

describe('Matching Engine Unit Tests', () => {
  describe('hasScheduleConflict', () => {
    it('detects overlapping time on matching days', () => {
      const candidateSchedule: TimeSlot[] = [
        { day: 'MW', startTime: '10:00', endTime: '11:15' }
      ];

      const sectionTimes: TimeSlot[] = [
        { day: 'Monday', startTime: '10:30', endTime: '11:45' }
      ];

      expect(hasScheduleConflict(candidateSchedule, sectionTimes)).toBe(true);
    });

    it('returns false when days do not overlap', () => {
      const candidateSchedule: TimeSlot[] = [
        { day: 'MW', startTime: '10:00', endTime: '11:15' }
      ];

      const sectionTimes: TimeSlot[] = [
        { day: 'TR', startTime: '10:00', endTime: '11:15' }
      ];

      expect(hasScheduleConflict(candidateSchedule, sectionTimes)).toBe(false);
    });

    it('returns false when times do not overlap on the same day', () => {
      const candidateSchedule: TimeSlot[] = [
        { day: 'Monday', startTime: '09:00', endTime: '10:00' }
      ];

      const sectionTimes: TimeSlot[] = [
        { day: 'Monday', startTime: '10:30', endTime: '11:45' }
      ];

      expect(hasScheduleConflict(candidateSchedule, sectionTimes)).toBe(false);
    });

    it('returns false when schedule arrays are empty or undefined', () => {
      expect(hasScheduleConflict([], [])).toBe(false);
      expect(hasScheduleConflict(undefined, undefined)).toBe(false);
    });
  });

  describe('solveMaxWeightBipartiteMatching (Hungarian Algorithm)', () => {

    it('solves simple 2x2 max weight matching correctly', () => {
      // Row 0 prefers Col 0 (weight 10), Row 1 prefers Col 1 (weight 20)
      const matrix = [
        [10, 2],
        [1, 20]
      ];

      const assignment = solveMaxWeightBipartiteMatching(matrix);
      expect(assignment[0]).toBe(0);
      expect(assignment[1]).toBe(1);
    });

    it('prefers global total maximum over greedy local pick', () => {
      // Greedy pick for Row 0 would be Col 0 (score 10), leaving Row 1 with Col 1 (score 1) => total = 11.
      // Global optimal: Row 0 -> Col 1 (score 9), Row 1 -> Col 0 (score 9) => total = 18!
      const matrix = [
        [10, 9],
        [9, 1]
      ];

      const assignment = solveMaxWeightBipartiteMatching(matrix);
      expect(assignment[0]).toBe(1);
      expect(assignment[1]).toBe(0);
    });

    it('handles unbalanced matrix (more candidates than section slots)', () => {
      // 2 slots, 3 candidates
      const matrix = [
        [5, 15, 2],
        [1, 3, 20]
      ];

      const assignment = solveMaxWeightBipartiteMatching(matrix);
      expect(assignment[0]).toBe(1); // candidate 1 (score 15)
      expect(assignment[1]).toBe(2); // candidate 2 (score 20)
    });

    it('handles invalid / -Infinity conflict cells correctly', () => {
      const matrix = [
        [-Infinity, 8],
        [10, -Infinity]
      ];

      const assignment = solveMaxWeightBipartiteMatching(matrix);
      expect(assignment[0]).toBe(1);
      expect(assignment[1]).toBe(0);
    });
  });
});
