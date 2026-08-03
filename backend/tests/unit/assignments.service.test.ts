import { describe, it, expect } from 'vitest';
import AssignmentService from '../../services/assignments.service.js';
import Candidate from '../../models/Candidate.js';
import Section from '../../models/Section.js';
import Assignment from '../../models/Assignment.js';
import { WeightConfig } from '../../types/domain.types.js';

describe('AssignmentService Unit Tests', () => {
  describe('getSeniorityScore', () => {
    it('returns correct score for Junior', () => {
      expect(AssignmentService.getSeniorityScore('Junior')).toBe(0.25);
    });

    it('returns correct score for Senior', () => {
      expect(AssignmentService.getSeniorityScore('Senior')).toBe(0.5);
    });

    it('returns correct score for Masters', () => {
      expect(AssignmentService.getSeniorityScore('Masters')).toBe(1);
    });

    it('returns correct score for Doctorate', () => {
      expect(AssignmentService.getSeniorityScore('Doctorate')).toBe(1.5);
    });

    it('returns 0 for unknown seniority', () => {
      expect(AssignmentService.getSeniorityScore('Freshman')).toBe(0);
      expect(AssignmentService.getSeniorityScore('')).toBe(0);
    });
  });

  describe('previousSemester', () => {
    it('returns previous fall semester for a spring semester', () => {
      expect(AssignmentService.previousSemester('Spring 2025')).toBe('Fall 2024');
      expect(AssignmentService.previousSemester('Spring 2024')).toBe('Fall 2023');
    });

    it('returns spring semester of same year for a fall semester', () => {
      expect(AssignmentService.previousSemester('Fall 2024')).toBe('Spring 2024');
    });

    it('returns null for invalid semester formats', () => {
      expect(AssignmentService.previousSemester('Invalid')).toBeNull();
      expect(AssignmentService.previousSemester('Spring ABC')).toBeNull();
    });
  });

  describe('calculateCandidateScore', () => {
    const weights: WeightConfig = {
      gpa: 0,
      seniority: 0.2,
      experience: 0.8,
      keywords: 0.3,
      professor_preference: 0.5
    };

    it('calculates weighted score accurately', () => {
      const mockCandidate = {
        name: 'Alice Smith',
        netid: 'axs123456',
        gpa: 3.8,
        seniority: 'Masters', // score = 1
        previous_grader_experience: true, // score = 1
        resume_keywords: ['java', 'c++', 'python'],
        semester: 'Spring 2025'
      } as any;

      const mockSection = {
        course_name: 'CS101',
        section_num: '001',
        keywords: ['java', 'python'], // 2/2 match = 1.0 ratio
        semester: 'Spring 2025',
        num_required_graders: 1
      } as any;

      // Expected: (3.8 * 0) + (1 * 0.2) + (1 * 0.8) + (1.0 * 0.3) = 0 + 0.2 + 0.8 + 0.3 = 1.3
      const score = AssignmentService.calculateCandidateScore(mockCandidate, mockSection, weights);
      expect(score).toBeCloseTo(1.3);
    });

    it('handles candidate with no keyword matches and no experience', () => {
      const mockCandidate = {
        name: 'Bob Jones',
        netid: 'bxj654321',
        gpa: 3.2,
        seniority: 'Junior', // score = 0.25
        previous_grader_experience: false, // score = 0
        resume_keywords: ['html', 'css'],
        semester: 'Spring 2025'
      } as any;

      const mockSection = {
        course_name: 'CS4337',
        section_num: '001',
        keywords: ['java', 'c++'],
        semester: 'Spring 2025',
        num_required_graders: 1
      } as any;

      // Expected: (3.2 * 0) + (0.25 * 0.2) + (0 * 0.8) + (0 * 0.3) = 0.05
      const score = AssignmentService.calculateCandidateScore(mockCandidate, mockSection, weights);
      expect(score).toBeCloseTo(0.05);
    });

    it('ignores schedule conflict when enable_schedule_conflict_check is false', () => {
      const mockCandidate = {
        name: 'Conflicting Candidate',
        netid: 'cxc123456',
        gpa: 3.5,
        seniority: 'Senior',
        previous_grader_experience: true,
        class_schedule: [{ day: 'Monday', startTime: '10:00', endTime: '11:15' }]
      } as any;

      const mockSection = {
        course_name: 'CS2336',
        section_num: '001',
        meeting_times: [{ day: 'Monday', startTime: '10:30', endTime: '11:45' }],
        num_required_graders: 1
      } as any;

      const score = AssignmentService.calculateCandidateScore(mockCandidate, mockSection, {
        ...weights,
        enable_schedule_conflict_check: false
      });

      expect(score).toBeGreaterThan(0);
      expect(score).not.toBe(-Infinity);
    });

    it('returns -Infinity for schedule conflict when enable_schedule_conflict_check is true', () => {
      const mockCandidate = {
        name: 'Conflicting Candidate',
        netid: 'cxc123456',
        gpa: 3.5,
        seniority: 'Senior',
        previous_grader_experience: true,
        class_schedule: [{ day: 'Monday', startTime: '10:00', endTime: '11:15' }]
      } as any;

      const mockSection = {
        course_name: 'CS2336',
        section_num: '001',
        meeting_times: [{ day: 'Monday', startTime: '10:30', endTime: '11:45' }],
        num_required_graders: 1
      } as any;

      const score = AssignmentService.calculateCandidateScore(mockCandidate, mockSection, {
        ...weights,
        enable_schedule_conflict_check: true
      });

      expect(score).toBe(-Infinity);
    });
  });

  describe('Database Operations for Assignments', () => {
    it('creates manual candidate assignment', async () => {
      const candidate = await Candidate.create({
        name: 'Test Candidate',
        netid: 'txc100001',
        gpa: 3.5,
        seniority: 'Senior',
        major: 'Computer Science',
        semester: 'Spring 2025'
      });

      const section = await Section.create({
        course_name: 'CS2336',
        section_num: '001',
        instructor: { name: 'Dr. John', netid: 'jxd100000' },
        num_required_graders: 1,
        semester: 'Spring 2025'
      });

      const assignment = await AssignmentService.assignCandidateToSection(
        candidate._id.toString(),
        section._id.toString(),
        'Spring 2025'
      );

      expect(assignment).toBeDefined();
      expect(assignment.manuallyAssigned).toBe(true);
      expect(assignment.grader_id?.toString()).toBe(candidate._id.toString());
      expect(assignment.course_section_id.toString()).toBe(section._id.toString());
    });

    it('unassigns a candidate successfully', async () => {
      const candidate = await Candidate.create({
        name: 'Test Candidate 2',
        netid: 'txc100002',
        gpa: 3.9,
        seniority: 'Masters',
        major: 'Computer Science',
        semester: 'Spring 2025'
      });

      const section = await Section.create({
        course_name: 'CS4348',
        section_num: '001',
        instructor: { name: 'Dr. Smith', netid: 'sxs200000' },
        num_required_graders: 1,
        semester: 'Spring 2025'
      });

      const initialAssignment = await Assignment.create({
        grader_id: candidate._id,
        course_section_id: section._id,
        manuallyAssigned: true,
        status: 'pending',
        semester: 'Spring 2025',
        score: 1.5
      });

      const unassigned = await AssignmentService.unassignCandidate(initialAssignment._id.toString());
      expect(unassigned.grader_id).toBeUndefined();
      expect(unassigned.manuallyAssigned).toBe(false);
      expect(unassigned.score).toBe(0);
    });
  });
});
