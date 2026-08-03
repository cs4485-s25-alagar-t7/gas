import { describe, it, expect } from 'vitest';
import CandidateService from '../../services/candidates.service.js';
import Candidate from '../../models/Candidate.js';
import Section from '../../models/Section.js';
import Assignment from '../../models/Assignment.js';

describe('CandidateService Unit Tests', () => {
  it('adds a candidate successfully', async () => {
    const candidateData = {
      name: 'John Doe',
      netid: 'jxd900000',
      gpa: 3.75,
      seniority: 'Masters' as const,
      major: 'Computer Science',
      semester: 'Spring 2025'
    };

    const created = await CandidateService.addCandidate(candidateData);
    expect(created).toBeDefined();
    expect(created._id).toBeDefined();
    expect(created.name).toBe('John Doe');
    expect(created.netid).toBe('jxd900000');
  });

  it('removes a candidate successfully', async () => {
    const candidate = await Candidate.create({
      name: 'Jane Doe',
      netid: 'jxd900001',
      gpa: 3.6,
      seniority: 'Senior',
      major: 'Computer Science',
      semester: 'Spring 2025'
    });

    const deleted = await CandidateService.removeCandidate(candidate._id.toString());
    expect(deleted).toBeDefined();
    expect(deleted?._id.toString()).toBe(candidate._id.toString());

    const found = await Candidate.findById(candidate._id);
    expect(found).toBeNull();
  });

  it('retrieves candidates and filters unassigned correctly', async () => {
    const candidate1 = await Candidate.create({
      name: 'Assigned Grader',
      netid: 'axg100001',
      gpa: 3.8,
      seniority: 'Masters',
      major: 'Computer Science',
      semester: 'Spring 2025'
    });

    const candidate2 = await Candidate.create({
      name: 'Unassigned Grader',
      netid: 'uxg100002',
      gpa: 3.5,
      seniority: 'Junior',
      major: 'Computer Science',
      semester: 'Spring 2025'
    });

    const section = await Section.create({
      course_name: 'CS3345',
      section_num: '001',
      instructor: { name: 'Dr. Lee', netid: 'lxl100000' },
      num_required_graders: 1,
      semester: 'Spring 2025'
    });

    await Assignment.create({
      grader_id: candidate1._id,
      course_section_id: section._id,
      semester: 'Spring 2025',
      status: 'pending',
      score: 1.0
    });

    const allCandidates = await CandidateService.getCandidates({ semester: 'Spring 2025' });
    expect(allCandidates.length).toBe(2);

    const unassignedOnly = await CandidateService.getCandidates({ semester: 'Spring 2025', unassigned: 'true' });
    expect(unassignedOnly.length).toBe(1);
    expect(unassignedOnly[0]._id).toBe(candidate2._id.toString());
  });
});
